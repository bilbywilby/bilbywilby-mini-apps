// PA Rating Dashboard — namespace-isolated ACA dashboard keyed to canonical
// rating_area_id (RA1–RA9) and county_fips (42XXX) keys. Geography derived
// from the PID/CMS mapping in the brief; FIPS codes follow PA's alphabetical
// odd-number assignment (42001 Adams … 42133 York). Documented PY2027 cases
// (requested→approved, crosswalk, carrier counts) come from the research
// text; benchmark/enrollment figures are deterministic SAMPLE seeds, labeled
// as such. Dark-pattern detectors mirror the research harness. Offline.

const AG = globalThis.AntiGem || null;
const memStore = {};
const storage = AG?.storage || {
  get: (k, fb) => (k in memStore ? memStore[k] : fb),
  set: (k, v) => { memStore[k] = v; },
  remove: (k) => { delete memStore[k]; },
};

export const RA_MEMBERSHIP = {
  RA1: ['Clarion', 'Crawford', 'Erie', 'Forest', 'McKean', 'Mercer', 'Venango', 'Warren'],
  RA2: ['Cameron', 'Elk', 'Potter'],
  RA3: ['Bradford', 'Carbon', 'Clinton', 'Lackawanna', 'Luzerne', 'Lycoming', 'Monroe', 'Pike', 'Sullivan', 'Susquehanna', 'Tioga', 'Wayne', 'Wyoming'],
  RA4: ['Allegheny', 'Armstrong', 'Beaver', 'Butler', 'Fayette', 'Greene', 'Indiana', 'Lawrence', 'Washington', 'Westmoreland'],
  RA5: ['Bedford', 'Blair', 'Cambria', 'Clearfield', 'Huntingdon', 'Jefferson', 'Somerset'],
  RA6: ['Centre', 'Columbia', 'Lehigh', 'Mifflin', 'Montour', 'Northampton', 'Northumberland', 'Schuylkill', 'Snyder', 'Union'],
  RA7: ['Adams', 'Berks', 'Lancaster', 'York'],
  RA8: ['Bucks', 'Chester', 'Delaware', 'Montgomery', 'Philadelphia'],
  RA9: ['Cumberland', 'Dauphin', 'Franklin', 'Fulton', 'Juniata', 'Lebanon', 'Perry'],
};
export const RA_LABELS = {
  RA1: 'Northwest', RA2: 'Northcentral Tier', RA3: 'Northeast',
  RA4: 'Pittsburgh Metro / Southwest', RA5: 'Southcentral Mountains',
  RA6: 'Central / Lehigh Valley', RA7: 'Southcentral',
  RA8: 'Philadelphia Metro / Southeast', RA9: 'Capital / Southcentral',
};
const COUNTIES_ALPHA = [
  'Adams', 'Allegheny', 'Armstrong', 'Beaver', 'Bedford', 'Berks', 'Blair', 'Bradford', 'Bucks', 'Butler',
  'Cambria', 'Cameron', 'Carbon', 'Centre', 'Chester', 'Clarion', 'Clearfield', 'Clinton', 'Columbia', 'Crawford',
  'Cumberland', 'Dauphin', 'Delaware', 'Elk', 'Erie', 'Fayette', 'Forest', 'Franklin', 'Fulton', 'Greene',
  'Huntingdon', 'Indiana', 'Jefferson', 'Juniata', 'Lackawanna', 'Lancaster', 'Lawrence', 'Lebanon', 'Lehigh', 'Luzerne',
  'Lycoming', 'McKean', 'Mercer', 'Mifflin', 'Monroe', 'Montgomery', 'Montour', 'Northampton', 'Northumberland', 'Perry',
  'Philadelphia', 'Pike', 'Potter', 'Schuylkill', 'Snyder', 'Somerset', 'Sullivan', 'Susquehanna', 'Tioga', 'Union',
  'Venango', 'Warren', 'Washington', 'Wayne', 'Westmoreland', 'Wyoming', 'York',
];
export function buildGeography() {
  const raByCounty = new Map();
  for (const [ra, counties] of Object.entries(RA_MEMBERSHIP)) for (const c of counties) raByCounty.set(c, ra);
  return COUNTIES_ALPHA.map((name, i) => ({
    county_name: name,
    county_fips: '42' + String(1 + i * 2).padStart(3, '0'),
    rating_area_id: raByCounty.get(name) || '',
    rating_area_label: RA_LABELS[raByCounty.get(name)] || '',
  }));
}
export const GEOGRAPHY = buildGeography();

export const ISSUERS_BY_RA = {
  RA1: ['Highmark Inc.', 'UPMC Health Options Inc.', 'Ambetter Health of Pennsylvania', 'UnitedHealthcare of PA'],
  RA2: ['Geisinger Health Plan', 'Highmark Inc.', 'UPMC Health Options Inc.'],
  RA3: ['Geisinger Health Plan', 'Highmark Inc.', 'Capital Advantage Assurance Co.', 'Ambetter Health of Pennsylvania'],
  RA4: ['Highmark Inc.', 'UPMC Health Options Inc.', 'Aetna (sample)', 'UnitedHealthcare of PA (sample)'],
  RA5: ['Geisinger Health Plan', 'Highmark Inc.', 'Capital Advantage Assurance Co.', 'Ambetter Health of Pennsylvania'],
  RA6: ['Ambetter Health of Pennsylvania', 'Capital Advantage Assurance Co.', 'Geisinger Health Plan', 'Highmark Inc.', 'Oscar Health Plan of PA', 'UPMC Health Options Inc.'],
  RA7: ['Capital Advantage Assurance Co.', 'Highmark Inc.', 'Geisinger Health Plan', 'Oscar Health Plan of PA'],
  RA8: ['Independence Blue Cross (sample)', 'Keystone Health Plan East', 'QCC Insurance Company', 'Health Partners Plans Inc.', 'Ambetter Health of Pennsylvania', 'Oscar Health Plan of PA'],
  RA9: ['Capital Advantage Assurance Co.', 'Geisinger Health Plan', 'Highmark Inc.', 'Keystone Health Plan Central', 'UPMC Health Options Inc.'],
};
// Documented PY2027 cases from the research text (PID-reported).
export const DOCUMENTED_CASES = [
  { issuer_name: 'Health Partners Plans Inc.', rating_area_id: 'RA8', requested_pct: 15.9, approved_pct: 18.3, crosswalk_tier_downgrade: false, area_issuer_count: 6, county_issuer_count: 6 },
  { issuer_name: 'Keystone Health Plan East', rating_area_id: 'RA8', requested_pct: 14.7, approved_pct: 16.0, crosswalk_tier_downgrade: false, area_issuer_count: 6, county_issuer_count: 6 },
  { issuer_name: 'QCC Insurance Company', rating_area_id: 'RA8', requested_pct: 19.9, approved_pct: 21.3, crosswalk_tier_downgrade: false, area_issuer_count: 6, county_issuer_count: 6 },
  { issuer_name: 'Ambetter Health of Pennsylvania Inc.', rating_area_id: 'RA6', requested_pct: 40.9, approved_pct: 35.1, crosswalk_tier_downgrade: false, area_issuer_count: 6, county_issuer_count: 3 },
  { issuer_name: 'Keystone Health Plan Central', rating_area_id: 'RA9', requested_pct: 33.8, approved_pct: 33.4, crosswalk_tier_downgrade: false, area_issuer_count: 5, county_issuer_count: 2 },
  { issuer_name: 'UnitedHealthcare of PA (Small Group Crosswalk)', rating_area_id: 'RA1', requested_pct: 8.0, approved_pct: 8.0, crosswalk_tier_downgrade: true, area_issuer_count: 4, county_issuer_count: 1 },
];
export const ENDPOINTS = [
  { name: 'PID ACA Health Rate Filings (PY2027)', url: 'https://www.pa.gov/agencies/insurance/posted-filings-reports-company-orders/posted-product-and-rate-filings/aca-health-rate-filings', note: 'Requested vs approved %, coverage maps, SERFF/PDF memoranda. Unstructured HTML — expect fragile scraping.' },
  { name: 'CMS Rate Review data (Worksheets I–III, 2027 SRP ZIP)', url: 'https://www.cms.gov/marketplace/resources/data/rate-review-data', note: 'URRT CSVs incl. SBEs like PA. Updated 2026-10-30 per research.' },
  { name: 'CMS Exchange/SBE Public Use Files', url: 'https://www.cms.gov/marketplace/resources/data/public-use-files', note: 'Use the SBE PUF for Pennie/PA — the standard FFE Exchange PUF excludes SBEs (zero PA rows trap).' },
];
export const FAILURE_MODES = [
  { mode: 'SBE PUF routing trap', detail: 'Standard Exchange PUFs exclude State-Based Exchanges — StateCode=PA returns 0 rows silently. Assert pa_row_count > 0.' },
  { mode: 'Unstructured pa.gov grids', detail: 'Post-migration HTML blocks, malformed rows, rowspan shifts. Parse statefully; cross-validate vs URRT CSVs.' },
  { mode: 'WAF / TLS / truncation', detail: 'Browser UA required (403 otherwise); verify Content-Length and testzip() on streamed ZIPs.' },
  { mode: 'Issuer entity fragmentation', detail: 'Highmark/Geisinger/Keystone split across subsidiaries — join on HIOS Issuer/Plan IDs, not display names.' },
  { mode: 'Partial-county over-attribution', detail: 'Area-listed carriers may serve only some counties — resolve at county FIPS via Service Area PUF.' },
];

function hashStr(s) {
  let h = 0;
  const t = String(s || '');
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
  return h;
}
export function enrolleeFor(county) {
  const name = typeof county === 'string' ? county : county.county_name;
  if (name === 'Philadelphia') return 185000;
  if (name === 'Allegheny') return 128500;
  return 700 + (hashStr(name) % 36000);
}
export function benchmarkFor(issuer, ratingAreaId) {
  return 360 + (hashStr(issuer + '|' + ratingAreaId) % 340);
}
export function sampleChangeFor(issuer, ratingAreaId) {
  return Math.round((((hashStr(ratingAreaId + '|' + issuer) % 210) - 30)) ) / 10;
}
function normIssuer(s) {
  return String(s || '').toLowerCase().replace(/\b(inc|co|company|llc|corp)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
export function documentedFor(issuer, ratingAreaId) {
  const n = normIssuer(issuer);
  return DOCUMENTED_CASES.find(c =>
    c.rating_area_id === ratingAreaId &&
    (normIssuer(c.issuer_name) === n || normIssuer(c.issuer_name).startsWith(n) || n.startsWith(normIssuer(c.issuer_name)))
  ) || null;
}
export function planFactsForArea(ratingAreaId) {
  const issuers = ISSUERS_BY_RA[ratingAreaId] || [];
  return issuers.map(issuer => ({
    issuer_name: issuer,
    rating_area_id: ratingAreaId,
    plan_year: 2027,
    market_type: 'Individual',
    metal_tiers: ['Bronze', 'Silver', 'Gold'],
    benchmark_silver_rate: benchmarkFor(issuer, ratingAreaId),
    sample_change_pct: sampleChangeFor(issuer, ratingAreaId),
    documented: documentedFor(issuer, ratingAreaId),
  }));
}
export function detectDarkPatterns(records) {
  const findings = [];
  for (const row of records || []) {
    const issuer = row.issuer_name || 'UNKNOWN';
    const area = row.rating_area_id || 'UNKNOWN';
    const req = Number(row.requested_pct) || 0;
    const app = Number(row.approved_pct) || 0;
    if (app > req) findings.push({ pattern: 'UPWARD_REGULATORY_REVISION', issuer, rating_area: area, detail: `Approved ${app}% exceeded request ${req}% by +${Math.round((app - req) * 10) / 10}%.` });
    if (app >= 25) findings.push({ pattern: 'EXTREME_RATE_SHOCK', issuer, rating_area: area, detail: `Approved hike ${app}% compounds the post-subsidy-expiry cliff.` });
    if (row.crosswalk_tier_downgrade) findings.push({ pattern: 'TIER_DOWNGRADE_CROSSWALK', issuer, rating_area: area, detail: 'Nominal delta masks a forced Silver/Gold → Bronze deductible shift.' });
    const areaCount = Number(row.area_issuer_count) || 0;
    const countyCount = row.county_issuer_count === undefined ? areaCount : Number(row.county_issuer_count) || 0;
    if (areaCount >= 3 && countyCount <= 1) findings.push({ pattern: 'RATING_AREA_MONOPOLY_MASK', issuer, rating_area: area, detail: `Area reports ${areaCount} carriers, but the county has ${countyCount}.` });
    if ((Number(row.subsidiary_spread_pct) || 0) > 15) findings.push({ pattern: 'SUBSIDIARY_PRICE_SPREAD', issuer, rating_area: area, detail: `Sister-entity spread ${row.subsidiary_spread_pct}% exceeds the 15% steering threshold (sample field).` });
  }
  return findings;
}
export function auditStatusForArea(ratingAreaId) {
  const cases = DOCUMENTED_CASES.filter(c => c.rating_area_id === ratingAreaId);
  const findings = detectDarkPatterns(cases);
  const flagged = findings.some(f => f.pattern === 'UPWARD_REGULATORY_REVISION' || f.pattern === 'TIER_DOWNGRADE_CROSSWALK');
  if (flagged) return 'Flagged';
  if (cases.length) return 'Verified';
  return 'Pending';
}
export function countiesForArea(ratingAreaId) {
  if (!ratingAreaId || ratingAreaId === 'ALL') return [...GEOGRAPHY];
  return GEOGRAPHY.filter(g => g.rating_area_id === ratingAreaId);
}
export function kpisFor(scope) {
  const s = scope || {};
  const counties = s.countyFips
    ? GEOGRAPHY.filter(g => g.county_fips === s.countyFips)
    : countiesForArea(s.areaId);
  const areas = [...new Set(counties.map(c => c.rating_area_id))];
  const facts = areas.flatMap(ra => planFactsForArea(ra));
  const cases = DOCUMENTED_CASES.filter(c => areas.includes(c.rating_area_id));
  const benchmark = facts.length ? Math.round(facts.reduce((sum, f) => sum + f.benchmark_silver_rate, 0) / facts.length) : null;
  const delta = cases.length
    ? Math.round((cases.reduce((sum, c) => sum + c.approved_pct, 0) / cases.length) * 10) / 10
    : facts.length ? Math.round((facts.reduce((sum, f) => sum + f.sample_change_pct, 0) / facts.length) * 10) / 10 : null;
  return {
    carriers: facts.length,
    benchmark,
    avgChangePct: delta,
    deltaSource: cases.length ? `documented cases (${cases.length})` : 'sample seed',
    enrollment: counties.reduce((sum, c) => sum + enrolleeFor(c), 0),
    counties: counties.length,
    areas,
  };
}
function normCountyName(s) {
  return String(s ?? '').trim().toLowerCase().replace(/\s+county$/, '').replace(/\s+/g, ' ');
}
export function validateCountyLookup(input) {
  const t = String(input ?? '').trim();
  if (!t) return { ok: false, kind: 'empty', warning: 'Enter a county name, a 42XXX FIPS code, or a ZIP to check.' };
  if (/^\d{5}$/.test(t)) {
    if (t.startsWith('42')) {
      const hit = GEOGRAPHY.find(g => g.county_fips === t);
      if (hit) return { ok: true, kind: 'fips', county: hit };
      return { ok: false, kind: 'fips-unmapped', warning: `FIPS ${t} is not a mapped PA county in dim_pa_geography — no default applied.` };
    }
    return { ok: false, kind: 'zip-ambiguous', warning: `ZIP ${t} is not resolved here: PA ZIPs span county lines, so this needs a ZIP→county crosswalk. Pick the county (or its 42XXX FIPS) instead — no area was assumed.` };
  }
  const key = normCountyName(t);
  const exact = GEOGRAPHY.find(g => normCountyName(g.county_name) === key);
  if (exact) return { ok: true, kind: 'name', county: exact };
  const partial = GEOGRAPHY.filter(g => normCountyName(g.county_name).includes(key) || key.includes(normCountyName(g.county_name)));
  if (partial.length === 1) return { ok: false, kind: 'ambiguous', warning: `“${t}” looks like ${partial[0].county_name} (${partial[0].county_fips}, ${partial[0].rating_area_id}) — not auto-selected; confirm the exact county.`, candidates: partial };
  if (partial.length > 1) return { ok: false, kind: 'ambiguous', warning: `“${t}” matches ${partial.length} counties (${partial.slice(0, 5).map(g => g.county_name).join(', ')}…) — ambiguous, no default applied.`, candidates: partial };
  return { ok: false, kind: 'unmapped', warning: `“${t}” is not in dim_pa_geography (67 PA counties) — unmapped lookups warn instead of defaulting to an area.` };
}
export function formatCount(n) {
  return Math.trunc(Number(n) || 0).toLocaleString('en-US');
}
export function formatMoney(n) {
  return '$' + formatCount(Math.round(Number(n) || 0));
}

// ---------------------------------------------------------------- DOM wiring
function el(id) { return document.getElementById(id); }
function toast(msg) { if (AG?.ui?.toast) AG.ui.toast(msg); else console.log('toast:', msg); }
async function copyText(text, what = 'Copied') {
  try {
    if (AG?.device?.copy) await AG.device.copy(text);
    else if (navigator.clipboard) await navigator.clipboard.writeText(text);
    else throw new Error('copy unavailable');
    AG?.device?.haptic?.('success');
    toast(what);
  } catch (e) {
    console.error('copy failed', e);
    toast('Copy failed — long-press the text to select it manually');
  }
}
function badge(text, cls) {
  const b = document.createElement('span');
  b.className = 'ag-badge ' + (cls || 'badge-soft');
  b.textContent = text;
  return b;
}

function init() {
  let selectedArea = 'RA6';
  let selectedCountyFips = '';
  let selectedYear = '2027';
  let currentTab = 'dash';
  let liveSeed = null;
  if (typeof window !== 'undefined') {
    if (window.__PA_LIVE_RATING_SEED__) liveSeed = window.__PA_LIVE_RATING_SEED__;
    window.applyLiveRatingSeed = (indexed) => { liveSeed = indexed; renderDashboard(); };
    window.addEventListener('pa-live-seed-loaded', (e) => { liveSeed = e.detail; renderDashboard(); });
  }

  function areaOptions() {
    const sel = el('areaSel');
    sel.innerHTML = '';
    const all = document.createElement('option'); all.value = 'ALL'; all.textContent = 'All Areas (RA1–RA9)';
    sel.appendChild(all);
    for (const ra of Object.keys(RA_MEMBERSHIP)) {
      const o = document.createElement('option'); o.value = ra; o.textContent = `${ra} — ${RA_LABELS[ra]}`;
      sel.appendChild(o);
    }
    sel.value = selectedArea;
  }
  function countyOptions() {
    const sel = el('countySel');
    const prev = selectedCountyFips;
    sel.innerHTML = '';
    const all = document.createElement('option'); all.value = ''; all.textContent = 'All counties in area';
    sel.appendChild(all);
    for (const g of countiesForArea(selectedArea)) {
      const o = document.createElement('option'); o.value = g.county_fips; o.textContent = `${g.county_name} (${g.county_fips})`;
      sel.appendChild(o);
    }
    sel.value = [...sel.options].some(o => o.value === prev) ? prev : '';
    selectedCountyFips = sel.value;
  }

  function renderDashboard() {
    const k = kpisFor({ areaId: selectedArea, countyFips: selectedCountyFips || undefined });
    el('kpiCarriers').textContent = k.carriers;
    let benchmark = k.benchmark;
    let enrollment = k.enrollment;
    if (liveSeed && liveSeed.byRatingArea) {
      const liveBenches = (k.areas || []).map(ra => liveSeed.byRatingArea[ra] && liveSeed.byRatingArea[ra].avg_silver_benchmark).filter(v => v !== null && v !== undefined && v !== '').map(Number).filter(Number.isFinite);
      if (liveBenches.length) benchmark = Math.round(liveBenches.reduce((s, v) => s + v, 0) / liveBenches.length);
      const scopeCounties = selectedCountyFips ? GEOGRAPHY.filter(g => g.county_fips === selectedCountyFips) : countiesForArea(selectedArea);
      const liveEnroll = scopeCounties.reduce((s, g) => s + ((liveSeed.byFips && liveSeed.byFips[g.county_fips]) || []).reduce((a, r) => a + (Number(r.enrollment) || 0), 0), 0);
      if (liveEnroll > 0) enrollment = liveEnroll;
    }
    el('kpiBenchmark').textContent = benchmark !== null && benchmark !== undefined ? formatMoney(benchmark) : '—';
    el('kpiDelta').textContent = k.avgChangePct !== null ? (k.avgChangePct > 0 ? '+' : '') + k.avgChangePct + '%' : '—';
    el('kpiEnroll').textContent = formatCount(enrollment);
    const county = GEOGRAPHY.find(g => g.county_fips === selectedCountyFips);
    el('scopeLine').textContent =
      `scope = ${county ? `${county.county_name} County (${county.county_fips}) · ${county.rating_area_id}` : selectedArea === 'ALL' ? 'all rating areas' : `${selectedArea} ${RA_LABELS[selectedArea] || ''}`} · plan_year ${selectedYear} · ${k.counties} ${k.counties === 1 ? 'county' : 'counties'} · delta source: ${k.deltaSource} · benchmark/enrollment: ${liveSeed ? 'LIVE_INGESTED' : 'SAMPLE seed'}`;
    // carrier matrix
    const wrap = el('carrierList');
    wrap.innerHTML = '';
    const areas = county ? [county.rating_area_id] : selectedArea === 'ALL' ? Object.keys(RA_MEMBERSHIP) : [selectedArea];
    let shown = 0;
    for (const ra of areas) {
      if (areas.length > 1) {
        const h = document.createElement('div'); h.className = 'group-title'; h.textContent = `${ra} — ${RA_LABELS[ra]}`;
        wrap.appendChild(h);
      }
      for (const f of planFactsForArea(ra)) {
        shown++;
        const row = document.createElement('div'); row.className = 'carrier-row';
        const txt = document.createElement('span'); txt.className = 'txt';
        const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = f.issuer_name;
        const sub = document.createElement('span'); sub.className = 'sub';
        sub.textContent = f.documented
          ? `DOCUMENTED PY2027 · requested ${f.documented.requested_pct}% → approved ${f.documented.approved_pct}% (Δ ${Math.round((f.documented.approved_pct - f.documented.requested_pct) * 10) / 10}%) · benchmark ${formatMoney(f.benchmark_silver_rate)} (sample)`
          : `benchmark Silver ${formatMoney(f.benchmark_silver_rate)} (sample) · avg change ${f.sample_change_pct}% (sample)`;
        const chips = document.createElement('span');
        for (const m of f.metal_tiers) {
          const c = document.createElement('span'); c.className = 'metal-chip'; c.textContent = m; chips.appendChild(c);
        }
        txt.append(nm, sub, chips);
        row.append(txt);
        if (f.documented) { row.setAttribute('data-documented', 'true'); row.appendChild(badge('DOCUMENTED', 'badge-doc')); }
        wrap.appendChild(row);
      }
    }
    el('carrierEmpty').hidden = shown > 0;
    // enrollment bars
    const ew = el('enrollList');
    ew.innerHTML = '';
    const scopeCounties = countiesForArea(county ? county.rating_area_id : selectedArea)
      .filter(g => !selectedCountyFips || g.county_fips === selectedCountyFips)
      .sort((a, b) => enrolleeFor(b) - enrolleeFor(a));
    const maxE = Math.max(1, ...scopeCounties.map(c => enrolleeFor(c)));
    for (const g of scopeCounties.slice(0, 14)) {
      const row = document.createElement('div'); row.className = 'carrier-row';
      const txt = document.createElement('span'); txt.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = g.county_name;
      const sub = document.createElement('span'); sub.className = 'sub';
      sub.textContent = `${g.county_fips} · ${g.rating_area_id} · ${formatCount(enrolleeFor(g))} enrollees (sample)`;
      const barWrap = document.createElement('span'); barWrap.className = 'enroll-wrap';
      const bar = document.createElement('div'); bar.className = 'enroll-bar';
      bar.setAttribute('data-bar-fill', '');
      row.setAttribute('data-county-fips', g.county_fips);
      bar.style.width = Math.max(3, Math.round((enrolleeFor(g) / maxE) * 100)) + '%';
      txt.append(nm, sub, barWrap);
      barWrap.appendChild(bar);
      row.appendChild(txt);
      ew.appendChild(row);
    }
    if (scopeCounties.length > 14) {
      const note = document.createElement('p'); note.className = 'ag-caption ag-muted';
      note.textContent = `+ ${scopeCounties.length - 14} more counties in scope (see Counties tab).`;
      ew.appendChild(note);
    }
  }

  function renderCounties() {
    const q = el('countySearch').value.trim().toLowerCase();
    const wrap = el('countyList');
    wrap.innerHTML = '';
    let lastGroup = '';
    let shown = 0;
    for (const g of GEOGRAPHY) {
      if (q && !(g.county_name + ' ' + g.county_fips + ' ' + g.rating_area_id).toLowerCase().includes(q)) continue;
      shown++;
      if (g.rating_area_id !== lastGroup) {
        lastGroup = g.rating_area_id;
        const h = document.createElement('div'); h.className = 'group-title';
        h.textContent = `${g.rating_area_id} — ${g.rating_area_label} (${countiesForArea(g.rating_area_id).length} counties)`;
        wrap.appendChild(h);
      }
      const row = document.createElement('div'); row.className = 'county-row';
      const txt = document.createElement('span'); txt.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = g.county_name;
      const sub = document.createElement('span'); sub.className = 'sub';
      sub.textContent = `${g.county_fips} · ${formatCount(enrolleeFor(g))} enrollees (sample)`;
      txt.append(nm, sub);
      row.append(txt, badge(g.rating_area_id));
      row.addEventListener('click', () => {
        selectedArea = g.rating_area_id;
        selectedCountyFips = g.county_fips;
        el('areaSel').value = selectedArea;
        countyOptions();
        el('countySel').value = selectedCountyFips;
        renderDashboard();
        showTab('dash');
      });
      wrap.appendChild(row);
    }
    el('countyEmpty').hidden = shown > 0;
  }

  function renderAudit() {
    const wrap = el('auditList');
    wrap.innerHTML = '';
    for (const ra of Object.keys(RA_MEMBERSHIP)) {
      const status = auditStatusForArea(ra);
      const cases = DOCUMENTED_CASES.filter(c => c.rating_area_id === ra);
      const row = document.createElement('div'); row.className = 'audit-row';
      const txt = document.createElement('span'); txt.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm';
      nm.textContent = `${ra} — ${RA_LABELS[ra]}`;
      const sub = document.createElement('span'); sub.className = 'sub';
      sub.textContent = `${countiesForArea(ra).length} counties · plan_year 2027 · ${cases.length ? cases.length + ' documented case(s)' : 'sample seed only · provenance pending primary pull'}`;
      txt.append(nm, sub);
      row.append(txt, badge(status, status === 'Flagged' ? 'badge-flag' : status === 'Verified' ? 'badge-ok' : 'badge-soft'));
      wrap.appendChild(row);
    }
    const fw = el('findingList');
    fw.innerHTML = '';
    const findings = detectDarkPatterns(DOCUMENTED_CASES);
    for (const f of findings) {
      const row = document.createElement('div'); row.className = 'finding-row';
      const txt = document.createElement('span'); txt.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = `${f.pattern} — ${f.issuer} (${f.rating_area})`;
      const sub = document.createElement('span'); sub.className = 'sub'; sub.textContent = f.detail;
      txt.append(nm, sub);
      row.append(txt, badge('FLAGGED', 'badge-flag'));
      fw.appendChild(row);
    }
    el('findingEmpty').hidden = findings.length > 0;
    const ew = el('endpointList');
    ew.innerHTML = '';
    for (const e of ENDPOINTS) {
      const row = document.createElement('div'); row.className = 'endpoint-row';
      const txt = document.createElement('span'); txt.className = 'txt';
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = e.name;
      const sub = document.createElement('span'); sub.className = 'sub'; sub.textContent = e.note + ' · ' + e.url;
      txt.append(nm, sub);
      const copy = document.createElement('button');
      copy.type = 'button'; copy.className = 'ag-btn ag-btn-tonal'; copy.textContent = 'Copy URL';
      copy.addEventListener('click', () => copyText(e.url, 'Endpoint URL copied'));
      row.append(txt, copy);
      ew.appendChild(row);
    }
  }

  el('areaSel').addEventListener('change', (e) => {
    selectedArea = e.target.value;
    countyOptions();
    renderDashboard();
  });
  el('countySel').addEventListener('change', (e) => {
    selectedCountyFips = e.target.value;
    if (selectedCountyFips) {
      const g = GEOGRAPHY.find(x => x.county_fips === selectedCountyFips);
      if (g && g.rating_area_id !== selectedArea) {
        selectedArea = g.rating_area_id;
        el('areaSel').value = selectedArea;
        countyOptions();
        el('countySel').value = selectedCountyFips;
      }
    }
    renderDashboard();
  });
  el('yearSel').addEventListener('change', (e) => { selectedYear = e.target.value; renderDashboard(); });
  el('countySearch').addEventListener('input', renderCounties);
  el('lookupBtn').addEventListener('click', () => {
    const r = validateCountyLookup(el('lookupInput').value);
    el('lookupOut').textContent = r.ok
      ? `✓ matched\ncounty = ${r.county.county_name} County\ncounty_fips = ${r.county.county_fips}\nrating_area_id = ${r.county.rating_area_id} (${r.county.rating_area_label})\nvia = ${r.kind}`
      : `⚠ ${r.warning}` + (r.candidates && r.candidates.length ? `\ncandidates = ${r.candidates.slice(0, 5).map(g => `${g.county_name} ${g.county_fips}`).join(', ')}` : '');
  });

  function showTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-panel').forEach(pn => { pn.hidden = pn.id !== `tab-${tab}`; });
    document.querySelectorAll('.ag-navbar-item').forEach(b => {
      const active = b.dataset.tab === tab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll('.ag-navbar-item').forEach(b =>
    b.addEventListener('click', () => { showTab(b.dataset.tab); AG?.device?.haptic?.('selection'); }));
  if (AG?.onBack) {
    AG.onBack(() => {
      if (currentTab !== 'dash') { showTab('dash'); return true; }
      return false;
    });
  }

  globalThis.__paRatingDashboard = {
    GEOGRAPHY, RA_MEMBERSHIP, DOCUMENTED_CASES, buildGeography,
    enrolleeFor, benchmarkFor, documentedFor, planFactsForArea,
    detectDarkPatterns, auditStatusForArea, countiesForArea, kpisFor,
    validateCountyLookup, formatCount, formatMoney,
    state: () => ({ counties: GEOGRAPHY.length, area: selectedArea, county: selectedCountyFips || '(area scope)', findings: detectDarkPatterns(DOCUMENTED_CASES).length, live: !!liveSeed }),
  };

  areaOptions();
  countyOptions();
  renderDashboard();
  renderCounties();
  renderAudit();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}
