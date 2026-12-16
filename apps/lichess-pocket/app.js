// Lichess Pocket — daily puzzle solver (legal-move engine), player lookup,
// leaderboards, and coordinate training. Data: public lichess.org API
// (no account). Unofficial companion; not affiliated with Lichess.

const AG = globalThis.AntiGem || null;
const memStore = {};
const storage = AG && AG.storage ? AG.storage : {
  get: function (k, fb) { return k in memStore ? memStore[k] : fb; },
  set: function (k, v) { memStore[k] = v; },
  remove: function (k) { delete memStore[k]; },
  keys: function () { return Object.keys(memStore); },
};

export const COLS = 8;
export const GLYPHS = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

// --------------------------------------------------------------------- FEN
export function squareToXY(sq) {
  const s = String(sq || '');
  if (!/^[a-h][1-8]$/.test(s)) return null;
  return { x: s.charCodeAt(0) - 97, y: 8 - Number(s[1]) };
}
export function xyToSquare(x, y) {
  return String.fromCharCode(97 + x) + (8 - y);
}
export function parseFen(fen) {
  const parts = String(fen || '').trim().split(/\s+/);
  const rows = (parts[0] || '').split('/');
  if (rows.length !== 8) throw new Error('Invalid FEN: expected 8 ranks');
  const board = rows.map(function (row) {
    const out = [];
    for (const ch of row) {
      if (/[1-8]/.test(ch)) { for (let i = 0; i < Number(ch); i++) out.push(null); }
      else if (/[pnbrqkPNBRQK]/.test(ch)) out.push(ch);
      else throw new Error('Invalid FEN piece: ' + ch);
    }
    if (out.length !== 8) throw new Error('Invalid FEN rank width: ' + row);
    return out;
  });
  const turn = parts[1] === 'b' ? 'b' : 'w';
  const castling = !parts[2] || parts[2] === '-' ? '' : parts[2];
  const ep = parts[3] && parts[3] !== '-' ? squareToXY(parts[3]) : null;
  return { board, turn, castling, ep };
}
export function cloneState(st) {
  return {
    board: st.board.map(function (r) { return r.slice(); }),
    turn: st.turn,
    castling: st.castling,
    ep: st.ep ? { x: st.ep.x, y: st.ep.y } : null,
  };
}
export function kingPos(board, white) {
  const k = white ? 'K' : 'k';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (board[y][x] === k) return { x, y };
  return null;
}
export function isSquareAttacked(board, x, y, byWhite) {
  // pawns
  const pawnY = byWhite ? y + 1 : y - 1;
  const pawn = byWhite ? 'P' : 'p';
  for (const dx of [-1, 1]) {
    const px = x + dx;
    if (px >= 0 && px < 8 && pawnY >= 0 && pawnY < 8 && board[pawnY][px] === pawn) return true;
  }
  // knights
  const knight = byWhite ? 'N' : 'n';
  for (const [dx, dy] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && board[ny][nx] === knight) return true;
  }
  // king
  const king = byWhite ? 'K' : 'k';
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && board[ny][nx] === king) return true;
  }
  // sliders
  const rookLike = byWhite ? 'RQ' : 'rq';
  const bishopLike = byWhite ? 'BQ' : 'bq';
  const dirs = [
    [1, 0, rookLike], [-1, 0, rookLike], [0, 1, rookLike], [0, -1, rookLike],
    [1, 1, bishopLike], [1, -1, bishopLike], [-1, 1, bishopLike], [-1, -1, bishopLike],
  ];
  for (const [dx, dy, glyphs] of dirs) {
    let nx = x + dx, ny = y + dy;
    while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
      const p = board[ny][nx];
      if (p) { if (glyphs.includes(p)) return true; break; }
      nx += dx; ny += dy;
    }
  }
  return false;
}
function pseudoMoves(state, white) {
  const board = state.board;
  const moves = [];
  const inB = function (x, y) { return x >= 0 && x < 8 && y >= 0 && y < 8; };
  const own = function (p) { return p && (white ? p === p.toUpperCase() : p === p.toLowerCase()); };
  const foe = function (p) { return p && (white ? p === p.toLowerCase() : p === p.toUpperCase()); };
  const push = function (fx, fy, tx, ty, extra) {
    moves.push(Object.assign({ from: { x: fx, y: fy }, to: { x: tx, y: ty } }, extra || {}));
  };
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const p = board[y][x];
    if (!own(p)) continue;
    const kind = p.toLowerCase();
    if (kind === 'p') {
      const dir = white ? -1 : 1;
      const startRow = white ? 6 : 1;
      const promoRow = white ? 0 : 7;
      const oneY = y + dir;
      if (inB(x, oneY) && !board[oneY][x]) {
        if (oneY === promoRow) for (const pr of ['q', 'r', 'b', 'n']) push(x, y, x, oneY, { promo: pr });
        else push(x, y, x, oneY);
        const twoY = y + 2 * dir;
        if (y === startRow && !board[twoY][x]) push(x, y, x, twoY, { double: true });
      }
      for (const dx of [-1, 1]) {
        const tx = x + dx, ty = y + dir;
        if (!inB(tx, ty)) continue;
        const target = board[ty][tx];
        const isEp = state.ep && state.ep.x === tx && state.ep.y === ty;
        if (foe(target) || isEp) {
          if (ty === promoRow && foe(target)) for (const pr of ['q', 'r', 'b', 'n']) push(x, y, tx, ty, { promo: pr });
          else push(x, y, tx, ty, { epCapture: !!isEp && !target });
        }
      }
    } else if (kind === 'n') {
      for (const [dx, dy] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) {
        const tx = x + dx, ty = y + dy;
        if (inB(tx, ty) && !own(board[ty][tx])) push(x, y, tx, ty);
      }
    } else if (kind === 'k') {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const tx = x + dx, ty = y + dy;
        if (inB(tx, ty) && !own(board[ty][tx])) push(x, y, tx, ty);
      }
      // castling
      const row = white ? 7 : 0;
      if (x === 4 && y === row) {
        const enemy = !white;
        const safe = function (sx) { return !isSquareAttacked(board, sx, row, enemy); };
        const tryCastle = function (side) {
          const rights = side === 'K' || side === 'Q' ? (white ? 'KQ' : 'kq') : side;
          const has = side === 'K' ? state.castling.includes(white ? 'K' : 'k')
            : side === 'Q' ? state.castling.includes(white ? 'Q' : 'q')
            : false;
          if (!has) return;
          if (side === (white ? 'K' : 'K') || side === 'K') { /* handled below */ }
          return;
        };
        void tryCastle;
        // kingside
        const kRight = white ? 'K' : 'k';
        const qRight = white ? 'Q' : 'q';
        if (state.castling.includes(kRight) && !board[row][5] && !board[row][6] && (board[row][7] === (white ? 'R' : 'r')) &&
            safe(4) && safe(5) && safe(6)) push(x, y, 6, row, { castle: 'K' });
        if (state.castling.includes(qRight) && !board[row][3] && !board[row][2] && !board[row][1] && (board[row][0] === (white ? 'R' : 'r')) &&
            safe(4) && safe(3) && safe(2)) push(x, y, 2, row, { castle: 'Q' });
      }
    } else {
      const dirs = [];
      if (kind === 'b' || kind === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      if (kind === 'r' || kind === 'q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
      for (const [dx, dy] of dirs) {
        let tx = x + dx, ty = y + dy;
        while (inB(tx, ty)) {
          if (own(board[ty][tx])) break;
          push(x, y, tx, ty);
          if (foe(board[ty][tx])) break;
          tx += dx; ty += dy;
        }
      }
    }
  }
  return moves;
}
export function applyMove(stateIn, move) {
  const st = cloneState(stateIn);
  const board = st.board;
  const piece = board[move.from.y][move.from.x];
  if (!piece) throw new Error('No piece on ' + xyToSquare(move.from.x, move.from.y));
  const white = piece === piece.toUpperCase();
  board[move.from.y][move.from.x] = null;
  if (move.epCapture) board[move.from.y][move.to.x] = null;
  board[move.to.y][move.to.x] = move.promo ? (white ? move.promo.toUpperCase() : move.promo.toLowerCase()) : piece;
  if (move.castle) {
    const row = move.from.y;
    if (move.to.x === 6) { board[row][5] = board[row][7]; board[row][7] = null; }
    else if (move.to.x === 2) { board[row][3] = board[row][0]; board[row][0] = null; }
  }
  let cast = st.castling;
  const dropRight = function (ch) { cast = cast.replace(ch, ''); };
  if (piece === 'K') { dropRight('K'); dropRight('Q'); }
  if (piece === 'k') { dropRight('k'); dropRight('q'); }
  const rookHomes = { '7,7': 'K', '0,7': 'Q', '7,0': 'k', '0,0': 'q' };
  const fromKey = move.from.x + ',' + move.from.y;
  const toKey = move.to.x + ',' + move.to.y;
  if (rookHomes[fromKey]) dropRight(rookHomes[fromKey]);
  if (rookHomes[toKey]) dropRight(rookHomes[toKey]);
  st.castling = cast;
  st.ep = move.double ? { x: move.from.x, y: (move.from.y + move.to.y) / 2 } : null;
  st.turn = st.turn === 'w' ? 'b' : 'w';
  return st;
}
export function legalMoves(state) {
  const white = state.turn === 'w';
  return pseudoMoves(state, white).filter(function (m) {
    const next = applyMove(state, m);
    const kp = kingPos(next.board, white);
    if (!kp) return false;
    return !isSquareAttacked(next.board, kp.x, kp.y, !white);
  });
}
export function moveToUci(m) {
  return xyToSquare(m.from.x, m.from.y) + xyToSquare(m.to.x, m.to.y) + (m.promo || '');
}
export function parseUci(uci) {
  const s = String(uci || '').trim().toLowerCase();
  const from = squareToXY(s.slice(0, 2));
  const to = squareToXY(s.slice(2, 4));
  if (!from || !to) return null;
  return { from, to, promo: s[4] || null };
}
export function findMoveByUci(state, uci) {
  const want = parseUci(uci);
  if (!want) return null;
  const cand = legalMoves(state).filter(function (m) { return m.from.x === want.from.x && m.from.y === want.from.y && m.to.x === want.to.x && m.to.y === want.to.y; });
  if (!cand.length) return null;
  if (want.promo) return cand.find(function (m) { return m.promo === want.promo; }) || null;
  return cand.find(function (m) { return m.promo === 'q'; }) || cand[0];
}
export function applyUciSequence(stateIn, ucis) {
  let st = stateIn;
  for (let i = 0; i < ucis.length; i++) {
    const m = findMoveByUci(st, ucis[i]);
    if (!m) return { state: st, applied: i, failedUci: ucis[i] };
    st = applyMove(st, m);
  }
  return { state: st, applied: ucis.length, failedUci: null };
}

// ------------------------------------------------------------------ lichess
export function normalizePuzzle(j) {
  const game = (j && j.game) || {};
  const puzzle = (j && j.puzzle) || {};
  return {
    id: puzzle.id || game.id || '',
    rating: puzzle.rating ?? null,
    plays: puzzle.plays ?? 0,
    themes: Array.isArray(puzzle.themes) ? puzzle.themes : [],
    initialPly: puzzle.initialPly ?? null,
    fen: puzzle.fen || game.fen || '',
    perf: typeof game.perf === 'string' ? game.perf : ((game.perf && (game.perf.key || game.perf.name)) || ''),
    setupMoves: String(game.moves || '').trim() ? String(game.moves).trim().split(/\s+/) : [],
    solution: Array.isArray(puzzle.solution) ? puzzle.solution : [],
  };
}
// Daily-puzzle semantics (auto-detected): either solution[0] is the user's
// first move after all setup moves, or it is the opponent move that creates
// the puzzle position (user starts at solution[1]).
export function resolvePuzzleStart(puz) {
  const start = parseFen(puz.fen);
  const seqA = applyUciSequence(start, puz.setupMoves);
  if (seqA.failedUci === null && puz.solution.length && findMoveByUci(seqA.state, puz.solution[0])) {
    return { state: seqA.state, index: 0, mode: 'after-setup' };
  }
  if (puz.setupMoves.length >= 1 && puz.solution.length >= 2) {
    const seqB = applyUciSequence(start, puz.setupMoves.slice(0, -1));
    if (seqB.failedUci === null && findMoveByUci(seqB.state, puz.solution[0])) {
      const after = applyMove(seqB.state, findMoveByUci(seqB.state, puz.solution[0]));
      return { state: after, index: 1, mode: 'opponent-first' };
    }
  }
  return { state: seqA.state, index: 0, mode: 'fallback' };
}
export function normalizePlayer(j) {
  if (!j || !j.username) return null;
  const perfs = {};
  for (const k of ['bullet', 'blitz', 'rapid', 'classical', 'correspondence', 'chess960', 'threeCheck', 'antichess', 'atomic', 'horde', 'racingKings', 'kingOfTheHill', 'crazyhouse']) {
    const p = j.perfs && j.perfs[k];
    if (p) perfs[k] = { rating: p.rating ?? null, games: p.nb ?? 0, rd: p.rd ?? null };
  }
  return {
    id: j.id || j.username.toLowerCase(), username: j.username, title: j.title || null,
    online: !!j.online, createdAt: j.createdAt || null, seenAt: j.seenAt || null,
    countAll: (j.count && j.count.all) || 0, perfs,
    profileUrl: 'https://lichess.org/@/' + encodeURIComponent(j.username),
  };
}
export function normalizeLeaderboard(j, perf) {
  const users = (j && j.users) || [];
  return users.slice(0, 10).map(function (u, i) {
    const p = (u.perfs && u.perfs[perf]) || {};
    return { rank: i + 1, username: u.username, title: u.title || null, rating: p.rating ?? null, games: p.nb ?? 0, online: !!u.online };
  });
}
export function extractRatingPoints(data, perf) {
  const entry = data && data[perf];
  if (!entry) return [];
  let pts = [];
  if (Array.isArray(entry)) pts = (entry[0] && entry[0].points) || entry;
  else pts = entry.points || [];
  const out = [];
  pts.forEach(function (p, i) {
    if (Array.isArray(p)) { const t = Number(p[0]), v = Number(p[1]); if (Number.isFinite(v)) out.push({ t: Number.isFinite(t) ? t : i, v }); }
    else if (typeof p === 'number') out.push({ t: i, v: p });
    else if (p && typeof p.rating === 'number') out.push({ t: i, v: p.rating });
  });
  return out;
}
export function randomSquare(rng) {
  const r = typeof rng === 'function' ? rng : Math.random;
  const x = Math.floor(r() * 8) % 8;
  const rank = Math.floor(r() * 8) % 8 + 1;
  return String.fromCharCode(97 + x) + rank;
}

// ---------------------------------------------------------------- DOM wiring
function el(id) { return document.getElementById(id); }
function toast(msg) { if (AG && AG.ui && AG.ui.toast) AG.ui.toast(msg); else console.log('toast:', msg); }
async function copyText(text, what) {
  try {
    if (AG && AG.device && AG.device.copy) await AG.device.copy(text);
    else if (navigator.clipboard) await navigator.clipboard.writeText(text);
    else throw new Error('no clipboard');
    toast(what || 'Copied');
  } catch (e) { toast('Copy failed — long-press to select and copy manually'); }
}
function fmtDate(ts) { return ts ? new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '—'; }
function fmtTime(ts) { return ts ? new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'; }
function elem(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function init() {
  let currentTab = 'puzzle';
  // puzzle state
  let puzzle = null;
  let startState = null;
  let startIndex = 0;
  let pos = null;
  let solIndex = 0;
  let orientation = 'w';
  let selected = null;
  let legalTargets = [];
  let lastMove = null;
  let wrongSquare = null;
  let hintSquare = null;
  let mistakes = 0;
  let solved = false;
  let playingSolution = false;
  let pendingPromo = null;
  // players
  let currentPlayer = null;
  let ratingHistory = null;
  let chartPerf = 'blitz';
  let lbPerf = 'blitz';
  let favPlayers = storage.get('lichess.favPlayers', {}) || {};
  // trainer
  let trainer = { active: false, endsAt: 0, timer: null, score: 0, streak: 0, correct: 0, attempts: 0, target: null, flipped: false };
  let trainerBest = storage.get('lichess.trainerBest', null);

  function saveFavs() { storage.set('lichess.favPlayers', favPlayers); }
  async function ensureNetwork() {
    if (!AG || !AG.permissions) return true;
    try {
      if (AG.permissions.query('network') === 'granted') return true;
      return (await AG.permissions.request('network')) === 'granted';
    } catch (e) { return false; }
  }
  async function fetchJson(url) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'omit' });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' from lichess.org');
    return await res.json();
  }
  function puzzleMsg(text, ok) {
    const m = el('puzzleMsg');
    m.textContent = text;
    m.classList.toggle('ok', !!ok);
  }
  function feedback(text, cls) {
    const f = el('puzzleFeedback');
    f.textContent = text;
    f.className = 'ag-body-s feedback-line' + (cls ? ' ' + cls : '');
  }

  // ---- board rendering (shared by puzzle + trainer) ----
  function renderBoardInto(container, state, opts) {
    opts = opts || {};
    container.innerHTML = '';
    const flipped = opts.orientation === 'b';
    for (let dr = 0; dr < 8; dr++) {
      for (let dc = 0; dc < 8; dc++) {
        const x = flipped ? 7 - dc : dc;
        const y = flipped ? 7 - dr : dr;
        const sq = xyToSquare(x, y);
        const cell = elem('div', 'sq ' + (((x + y) % 2 === 0) ? 'light' : 'dark'));
        cell.dataset.square = sq;
        const piece = state && state.board ? state.board[y][x] : null;
        if (piece) {
          const glyph = GLYPHS[piece.toLowerCase()] || '';
          const span = elem('span', piece === piece.toUpperCase() ? 'pc-w' : 'pc-b', glyph);
          cell.appendChild(span);
        }
        if (dc === 0) cell.appendChild(elem('span', 'coord-r', String(8 - y)));
        if (dr === 7) cell.appendChild(elem('span', 'coord-f', String.fromCharCode(97 + x)));
        if (opts.selected && opts.selected.x === x && opts.selected.y === y) cell.classList.add('selected');
        if (opts.targets && opts.targets.some(function (t) { return t.x === x && t.y === y; })) {
          cell.classList.add(piece ? 'legal-capture' : 'legal');
        }
        if (opts.lastMove) {
          if (opts.lastMove.from.x === x && opts.lastMove.from.y === y) cell.classList.add('last-from');
          if (opts.lastMove.to.x === x && opts.lastMove.to.y === y) cell.classList.add('last-to');
        }
        if (opts.wrong && opts.wrong.x === x && opts.wrong.y === y) cell.classList.add('wrong');
        if (opts.hint && opts.hint.x === x && opts.hint.y === y) cell.classList.add('hintsq');
        container.appendChild(cell);
      }
    }
  }

  // ---- puzzle flow ----
  function clonePos() { return pos ? cloneState(pos) : null; }
  function renderPuzzleMeta() {
    if (!puzzle) { el('puzzleMeta').textContent = 'Not loaded yet.'; return; }
    const themes = (puzzle.themes || []).join(', ') || '—';
    el('puzzleMeta').textContent = 'Puzzle #' + puzzle.id + (puzzle.rating ? ' · rating ' + puzzle.rating : '') +
      (puzzle.perf ? ' · ' + puzzle.perf : '') + ' · themes: ' + themes + ' · plays ' + Number(puzzle.plays || 0).toLocaleString();
    const wrap = el('solutionChips');
    wrap.innerHTML = '';
    puzzle.solution.forEach(function (uci, i) {
      const chip = elem('span', 'sol-chip' + (i < solIndex ? ' done' : i === solIndex ? ' current' : ''), uci);
      wrap.appendChild(chip);
    });
  }
  function renderPuzzle() {
    renderBoardInto(el('puzzleBoard'), pos, {
      orientation,
      selected,
      targets: legalTargets,
      lastMove,
      wrong: wrongSquare,
      hint: hintSquare,
    });
    renderPuzzleMeta();
  }
  function markSolved() {
    solved = true;
    feedback('Solved! 🎉' + (mistakes ? ' (' + mistakes + ' mistake' + (mistakes === 1 ? '' : 's') + ')' : ' — clean solve!'), 'good');
    el('solvedLine').textContent = puzzle ? 'Puzzle ' + puzzle.id + ' solved · ' + new Date().toLocaleString() : '';
    try { storage.set('lichess.solved.' + (puzzle ? puzzle.id : 'daily'), { at: Date.now(), mistakes }); } catch (e) { /* best effort */ }
    if (AG && AG.device && AG.device.haptic) AG.device.haptic('success');
  }
  function afterUserMove() {
    selected = null; legalTargets = []; pendingPromo = null;
    el('promoRow').hidden = true;
    wrongSquare = null;
    renderPuzzle();
    if (solIndex >= puzzle.solution.length) { markSolved(); return; }
    // opponent replies after a short beat
    setTimeout(function () {
      if (solIndex >= puzzle.solution.length) return;
      const oppUci = puzzle.solution[solIndex];
      const om = findMoveByUci(pos, oppUci);
      if (!om) { feedback('Opponent reply unavailable from here — reset and try the line.', 'bad'); return; }
      pos = applyMove(pos, om);
      lastMove = om;
      solIndex++;
      renderPuzzle();
      if (solIndex >= puzzle.solution.length) markSolved();
      else feedback('Opponent replied — your move.', '');
    }, 450);
  }
  function submitMove(move) {
    if (!puzzle || solved) return;
    const expected = puzzle.solution[solIndex];
    if (!expected) return;
    const got = moveToUci(move);
    if (got !== String(expected).toLowerCase()) {
      mistakes++;
      wrongSquare = { x: move.to.x, y: move.to.y };
      feedback('✗ Not the solution — try again.', 'bad');
      renderPuzzle();
      setTimeout(function () { wrongSquare = null; renderPuzzle(); }, 700);
      return;
    }
    pos = applyMove(pos, move);
    lastMove = move;
    solIndex++;
    feedback('✓ Correct!', 'good');
    afterUserMove();
  }
  function onPuzzleSquare(sq) {
    if (!puzzle || !pos || solved || playingSolution) return;
    const target = squareToXY(sq);
    if (!target) return;
    if (pendingPromo) return; // choose promotion first
    if (selected) {
      const candidates = legalTargets.filter(function (m) { return m.to.x === target.x && m.to.y === target.y; });
      if (candidates.length > 1) {
        pendingPromo = { from: selected, to: target, candidates };
        el('promoRow').hidden = false;
        return;
      }
      if (candidates.length === 1) { submitMove(candidates[0]); return; }
    }
    const piece = pos.board[target.y][target.x];
    const myTurnWhite = pos.turn === 'w';
    if (piece && (myTurnWhite ? piece === piece.toUpperCase() : piece === piece.toLowerCase())) {
      selected = target;
      legalTargets = legalMoves(pos).filter(function (m) { return m.from.x === target.x && m.from.y === target.y; });
    } else {
      selected = null;
      legalTargets = [];
    }
    renderPuzzle();
  }
  el('puzzleBoard').addEventListener('click', function (ev) {
    const cell = ev.target.closest('.sq');
    if (cell) onPuzzleSquare(cell.dataset.square);
  });
  document.querySelectorAll('.promo-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!pendingPromo) return;
      const m = pendingPromo.candidates.find(function (c) { return c.promo === b.dataset.promo; });
      pendingPromo = null;
      el('promoRow').hidden = true;
      if (m) submitMove(m);
    });
  });
  el('hintBtn').addEventListener('click', function () {
    if (!puzzle || solved || solIndex >= puzzle.solution.length) return;
    const exp = parseUci(puzzle.solution[solIndex]);
    if (!exp) return;
    hintSquare = exp.from;
    feedback('Hint: look at the piece on ' + xyToSquare(exp.from.x, exp.from.y) + '.', '');
    renderPuzzle();
    setTimeout(function () { hintSquare = null; renderPuzzle(); }, 1300);
  });
  el('resetPuzzleBtn').addEventListener('click', function () {
    if (!startState) return;
    pos = cloneState(startState);
    solIndex = startIndex;
    selected = null; legalTargets = []; lastMove = null; wrongSquare = null; hintSquare = null;
    mistakes = 0; solved = false; pendingPromo = null;
    el('promoRow').hidden = true;
    feedback('Position reset — find the best move.', '');
    el('solvedLine').textContent = '';
    renderPuzzle();
  });
  el('playSolutionBtn').addEventListener('click', async function () {
    if (!puzzle || playingSolution) return;
    playingSolution = true;
    feedback('Playing the solution…', '');
    while (solIndex < puzzle.solution.length && playingSolution) {
      const uci = puzzle.solution[solIndex];
      const m = findMoveByUci(pos, uci);
      if (!m) { feedback('Could not play ' + uci + ' from here.', 'bad'); break; }
      pos = applyMove(pos, m);
      lastMove = m;
      solIndex++;
      selected = null; legalTargets = [];
      renderPuzzle();
      await new Promise(function (r) { setTimeout(r, 650); });
    }
    playingSolution = false;
    if (solIndex >= puzzle.solution.length) markSolved();
  });
  el('flipBtn').addEventListener('click', function () {
    orientation = orientation === 'w' ? 'b' : 'w';
    renderPuzzle();
  });

  async function fetchDailyPuzzle() {
    puzzleMsg('Fetching today’s puzzle…', false);
    if (!(await ensureNetwork())) { puzzleMsg('Network permission needed for lichess.org.', false); return; }
    try {
      const j = await fetchJson('https://lichess.org/api/puzzle/daily');
      const puz = normalizePuzzle(j);
      if (!puz.fen || !puz.solution.length) throw new Error('Unexpected puzzle response');
      puzzle = puz;
      const resolved = resolvePuzzleStart(puz);
      startState = resolved.state;
      startIndex = resolved.index;
      pos = cloneState(resolved.state);
      solIndex = resolved.index;
      orientation = pos.turn;
      selected = null; legalTargets = []; lastMove = null; wrongSquare = null; hintSquare = null;
      mistakes = 0; solved = false; pendingPromo = null;
      el('promoRow').hidden = true;
      storage.set('lichess.lastPuzzle', puz);
      feedback('Find the best move — you play ' + (pos.turn === 'w' ? 'White' : 'Black') + '.', '');
      el('solvedLine').textContent = resolved.mode === 'opponent-first' ? 'Setup: opponent’s last move applied automatically.' : '';
      renderPuzzle();
      puzzleMsg('Loaded puzzle #' + puz.id + '.', true);
    } catch (e) {
      puzzleMsg('Puzzle fetch failed: ' + (e && e.message ? e.message : e), false);
    }
  }
  el('fetchPuzzleBtn').addEventListener('click', fetchDailyPuzzle);

  // ---- players ----
  function playerMsg(text, ok) {
    const m = el('playerMsg');
    m.textContent = text;
    m.classList.toggle('ok', !!ok);
  }
  function renderPlayerCard(p) {
    const wrap = el('playerCard');
    wrap.innerHTML = '';
    if (!p) return;
    const card = elem('div', 'ag-card ag-card-outlined player-card');
    const head = elem('div', 'lb-head');
    const name = elem('span', 'lb-name', (p.title ? '[' + p.title + '] ' : '') + p.username + (p.online ? ' ●' : ''));
    const favBtn = elem('button', 'ag-btn ag-btn-tonal', favPlayers[p.username.toLowerCase()] ? '★ Saved' : '☆ Save');
    favBtn.type = 'button';
    favBtn.addEventListener('click', function () {
      const key = p.username.toLowerCase();
      if (favPlayers[key]) delete favPlayers[key]; else favPlayers[key] = p.username;
      saveFavs(); renderPlayerCard(p); renderFavs();
    });
    head.append(name, favBtn);
    const meta = elem('p', 'ag-caption ag-muted lb-meta',
      'member since ' + (p.createdAt ? fmtDate(p.createdAt) : '—') + ' · last seen ' + (p.seenAt ? fmtTime(p.seenAt) : '—') + ' · ' + p.countAll.toLocaleString() + ' games');
    const grid = elem('div', 'ag-row stats-grid');
    for (const perf of ['bullet', 'blitz', 'rapid', 'classical']) {
      const pf = p.perfs[perf];
      const stat = elem('div', 'stat');
      stat.append(
        elem('div', 'ag-caption ag-muted', perf),
        elem('div', 'ag-title stat-val', pf && pf.rating !== null ? String(pf.rating) : '—'),
        elem('div', 'ag-caption ag-muted', pf ? pf.games.toLocaleString() + ' games' : ''),
      );
      grid.appendChild(stat);
    }
    const link = elem('a', 'ag-btn ag-btn-tonal ag-btn-block', 'Open on Lichess ↗');
    link.href = p.profileUrl; link.target = '_blank'; link.rel = 'noopener';
    card.append(head, meta, grid, link);
    wrap.appendChild(card);
  }
  function drawRatingChart() {
    const cv = el('ratingChart');
    if (!cv) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const wCss = cv.clientWidth || 320, hCss = cv.clientHeight || 160;
    cv.width = Math.round(wCss * dpr); cv.height = Math.round(hCss * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cs = getComputedStyle(document.documentElement);
    const grid = cs.getPropertyValue('--ag-outline-variant').trim() || '#888';
    const ink = cs.getPropertyValue('--ag-on-surface-variant').trim() || '#888';
    const primary = cs.getPropertyValue('--ag-primary').trim() || '#12924A';
    ctx.clearRect(0, 0, wCss, hCss);
    ctx.strokeStyle = grid; ctx.fillStyle = ink; ctx.font = '10px system-ui, sans-serif'; ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = 10 + (hCss - 26) * i / 3;
      ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(wCss - 8, y); ctx.stroke();
    }
    const pts = ratingHistory ? extractRatingPoints(ratingHistory, chartPerf) : [];
    if (pts.length < 2) {
      ctx.fillText(pts.length ? 'Only one rating point so far.' : 'Look up a player to draw their rating graph.', 38, hCss / 2);
      return;
    }
    const vals = pts.map(function (p) { return p.v; });
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi === lo) { hi += 1; lo -= 1; }
    const padV = (hi - lo) * 0.08;
    lo -= padV; hi += padV;
    const xFor = function (i) { return 36 + (i / (pts.length - 1)) * (wCss - 46); };
    const yFor = function (v) { return 10 + (1 - (v - lo) / (hi - lo)) * (hCss - 26); };
    ctx.fillText(String(Math.round(hi)), 2, 14);
    ctx.fillText(String(Math.round(lo)), 2, hCss - 12);
    ctx.strokeStyle = primary; ctx.lineWidth = 2.5;
    ctx.beginPath();
    pts.forEach(function (p, i) { const x = xFor(i), y = yFor(p.v); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.stroke();
    const last = pts[pts.length - 1];
    ctx.fillStyle = primary;
    ctx.beginPath(); ctx.arc(xFor(pts.length - 1), yFor(last.v), 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink;
    ctx.fillText('now ' + last.v, Math.min(wCss - 52, xFor(pts.length - 1) - 40), Math.max(12, yFor(last.v) - 6));
  }
  async function lookupPlayer(username) {
    const u = String(username || '').trim();
    if (!/^[A-Za-z0-9_-]{1,30}$/.test(u)) { playerMsg('Enter a valid Lichess username.', false); return; }
    if (!(await ensureNetwork())) { playerMsg('Network permission needed for lichess.org.', false); return; }
    playerMsg('Looking up ' + u + '…', false);
    try {
      const enc = encodeURIComponent(u);
      const pj = await fetchJson('https://lichess.org/api/user/' + enc);
      const p = normalizePlayer(pj);
      if (!p) throw new Error('Unexpected profile response');
      currentPlayer = p;
      renderPlayerCard(p);
      playerMsg('', true);
      try {
        ratingHistory = await fetchJson('https://lichess.org/api/user/' + enc + '/rating-history');
      } catch (e) { ratingHistory = null; }
      drawRatingChart();
    } catch (e) {
      const is404 = String(e.message || '').includes('404');
      playerMsg(is404 ? 'No such Lichess user: ' + u : 'Lookup failed: ' + (e && e.message ? e.message : e), false);
    }
  }
  el('playerSearchBtn').addEventListener('click', function () { lookupPlayer(el('playerInput').value); });
  el('playerInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') lookupPlayer(el('playerInput').value); });
  document.querySelectorAll('#perfChips .ag-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      chartPerf = b.dataset.perf;
      document.querySelectorAll('#perfChips .ag-chip').forEach(function (x) {
        const on = x.dataset.perf === chartPerf;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-pressed', String(on));
      });
      drawRatingChart();
    });
  });

  // leaderboards + favorites
  function saveFavs() { storage.set('lichess.favPlayers', favPlayers); }
  function renderFavs() {
    const wrap = el('favList');
    wrap.innerHTML = '';
    const names = Object.values(favPlayers);
    el('favEmpty').hidden = names.length > 0;
    for (const name of names) {
      const card = elem('div', 'ag-card ag-card-outlined fav-card');
      const head = elem('div', 'lb-head');
      const t = elem('span', 'lb-name', '★ ' + name);
      head.appendChild(t);
      const actions = elem('div', 'fav-actions');
      const look = elem('button', 'ag-btn ag-btn-tonal', 'Look up');
      look.type = 'button';
      look.addEventListener('click', function () { el('playerInput').value = name; lookupPlayer(name); });
      const del = elem('button', 'ag-btn ag-btn-danger', 'Remove');
      del.type = 'button';
      del.addEventListener('click', function () {
        delete favPlayers[String(name).toLowerCase()];
        saveFavs(); renderFavs();
        if (currentPlayer && currentPlayer.username.toLowerCase() === String(name).toLowerCase()) renderPlayerCard(currentPlayer);
      });
      actions.append(look, del);
      card.append(head, actions);
      wrap.appendChild(card);
    }
  }
  async function fetchLeaderboard() {
    const m = el('lbMsg');
    if (!(await ensureNetwork())) { m.textContent = 'Network permission needed for lichess.org.'; m.classList.remove('ok'); return; }
    m.textContent = 'Fetching ' + lbPerf + ' top 10…';
    m.classList.remove('ok');
    try {
      const j = await fetchJson('https://lichess.org/api/player/top/200/' + encodeURIComponent(lbPerf));
      const rows = normalizeLeaderboard(j, lbPerf);
      const wrap = el('lbList');
      wrap.innerHTML = '';
      for (const r of rows) {
        const card = elem('div', 'ag-card ag-card-outlined lb-card');
        const head = elem('div', 'lb-head');
        head.append(
          elem('span', 'lb-rank', '#' + r.rank),
          elem('span', 'lb-name', (r.title ? '[' + r.title + '] ' : '') + r.username + (r.online ? ' ●' : '')),
        );
        const meta = elem('p', 'ag-caption ag-muted lb-meta', r.rating !== null ? 'rating ' + r.rating : 'unrated' + ' · ' + r.games.toLocaleString() + ' games');
        const actions = elem('div', 'lb-actions');
        const view = elem('button', 'ag-btn ag-btn-tonal', 'View');
        view.type = 'button';
        view.addEventListener('click', function () { el('playerInput').value = r.username; lookupPlayer(r.username); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        const fav = elem('button', 'ag-btn ag-btn-tonal', favPlayers[r.username.toLowerCase()] ? '★ Saved' : '☆ Save');
        fav.type = 'button';
        fav.addEventListener('click', function () {
          const key = r.username.toLowerCase();
          if (favPlayers[key]) delete favPlayers[key]; else favPlayers[key] = r.username;
          saveFavs(); renderFavs(); fetchLeaderboardRefreshStarOnly();
        });
        actions.append(view, fav);
        card.append(head, meta, actions);
        wrap.appendChild(card);
      }
      m.textContent = 'Top ' + lbPerf + ' loaded.';
      m.classList.add('ok');
    } catch (e) {
      m.textContent = 'Leaderboard fetch failed: ' + (e && e.message ? e.message : e);
    }
  }
  function fetchLeaderboardRefreshStarOnly() { fetchLeaderboard(); }
  el('lbFetchBtn').addEventListener('click', fetchLeaderboard);
  document.querySelectorAll('#lbChips .ag-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      lbPerf = b.dataset.lb;
      document.querySelectorAll('#lbChips .ag-chip').forEach(function (x) {
        const on = x.dataset.lb === lbPerf;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-pressed', String(on));
      });
    });
  });

  // ---- coordinate trainer ----
  function renderTrainerBoard(flash) {
    const state = { board: Array.from({ length: 8 }, function () { return Array(8).fill(null); }), turn: 'w', castling: '', ep: null };
    renderBoardInto(el('trainerBoard'), state, {
      orientation: trainer.flipped ? 'b' : 'w',
      wrong: flash && flash.wrong ? squareToXY(flash.wrong) : null,
      hint: flash && flash.right ? squareToXY(flash.right) : null,
    });
  }
  function newTarget() {
    trainer.target = randomSquare();
    el('trPrompt').textContent = trainer.target;
  }
  function updateTrainerStats() {
    el('trScore').textContent = trainer.score;
    el('trStreak').textContent = trainer.streak;
    el('trBest').textContent = trainerBest ? trainerBest.score : '—';
  }
  function endTrainer() {
    trainer.active = false;
    if (trainer.timer) { clearInterval(trainer.timer); trainer.timer = null; }
    el('trTime').textContent = '0s';
    const acc = trainer.attempts ? Math.round((trainer.correct / trainer.attempts) * 100) : 0;
    const isBest = !trainerBest || trainer.score > trainerBest.score;
    if (isBest && trainer.attempts > 0) {
      trainerBest = { score: trainer.score, streak: trainer.streak, correct: trainer.correct, attempts: trainer.attempts, accuracy: acc, at: Date.now() };
      storage.set('lichess.trainerBest', trainerBest);
    }
    el('trMsg').textContent = 'Round over: ' + trainer.score + ' pts · ' + trainer.correct + '/' + trainer.attempts + ' correct (' + acc + '%)' + (isBest && trainer.attempts ? ' — new best! 🏆' : '');
    updateTrainerStats();
  }
  el('trStartBtn').addEventListener('click', function () {
    if (trainer.timer) clearInterval(trainer.timer);
    trainer = { ...trainer, active: true, score: 0, streak: 0, correct: 0, attempts: 0, endsAt: Date.now() + 30000 };
    newTarget();
    updateTrainerStats();
    el('trMsg').textContent = 'Go! Tap the square.';
    renderTrainerBoard(null);
    trainer.timer = setInterval(function () {
      const left = trainer.endsAt - Date.now();
      el('trTime').textContent = Math.max(0, Math.ceil(left / 1000)) + 's';
      if (left <= 0) endTrainer();
    }, 200);
    if (AG && AG.device && AG.device.haptic) AG.device.haptic('success');
  });
  el('trFlipBtn').addEventListener('click', function () {
    trainer.flipped = !trainer.flipped;
    renderTrainerBoard(null);
  });
  el('trainerBoard').addEventListener('click', function (ev) {
    const cell = ev.target.closest('.sq');
    if (!cell || !trainer.active) return;
    const sq = cell.dataset.square;
    trainer.attempts++;
    if (sq === trainer.target) {
      trainer.correct++;
      trainer.streak++;
      trainer.score += 10 + Math.min(trainer.streak, 5) * 2;
      el('trMsg').textContent = '✓ ' + sq + ' — streak ' + trainer.streak;
      if (AG && AG.device && AG.device.haptic) AG.device.haptic('light');
      newTarget();
      renderTrainerBoard(null);
    } else {
      const was = trainer.target;
      trainer.streak = 0;
      el('trMsg').textContent = '✗ That was ' + sq + ' — find ' + was + '.';
      if (AG && AG.device && AG.device.haptic) AG.device.haptic('error');
      renderTrainerBoard({ wrong: sq, right: was });
      setTimeout(function () { if (trainer.active) renderTrainerBoard(null); }, 450);
    }
    updateTrainerStats();
  });

  // ---- tabs ----
  function showTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-panel').forEach(function (p) { p.hidden = p.id !== 'tab-' + tab; });
    document.querySelectorAll('.ag-navbar-item').forEach(function (b) {
      const on = b.dataset.tab === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll('.ag-navbar-item').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.dataset.tab); if (AG && AG.device && AG.device.haptic) AG.device.haptic('selection'); });
  });
  if (AG && AG.onBack) {
    AG.onBack(function () {
      if (currentTab !== 'puzzle') { showTab('puzzle'); return true; }
      return false;
    });
  }

  globalThis.__lichess = {
    state: function () {
      return {
        puzzleId: puzzle ? puzzle.id : null,
        solIndex, solLen: puzzle ? puzzle.solution.length : 0,
        solved, mistakes, orientation,
        trainerScore: trainer.score, trainerActive: trainer.active,
      };
    },
    fetchDailyPuzzle,
  };

  // init: restore cached puzzle if present, else fetch
  const cachedPuzzle = storage.get('lichess.lastPuzzle', null);
  if (cachedPuzzle && cachedPuzzle.fen && cachedPuzzle.solution && cachedPuzzle.solution.length) {
    try {
      puzzle = cachedPuzzle;
      const resolved = resolvePuzzleStart(puzzle);
      startState = resolved.state;
      startIndex = resolved.index;
      pos = cloneState(resolved.state);
      solIndex = resolved.index;
      orientation = pos.turn;
      feedback('Cached puzzle loaded — tap Fetch for today’s.', '');
      renderPuzzle();
    } catch (e) { /* fall through to fetch */ }
  }
  updateTrainerStats();
  renderTrainerBoard(null);
  renderFavs();
  fetchDailyPuzzle();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}
