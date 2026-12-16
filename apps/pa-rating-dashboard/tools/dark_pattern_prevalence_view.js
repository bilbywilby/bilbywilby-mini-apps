(function () {
  "use strict";

  const PUBLIC_BANNER_TEXT =
    "PUBLIC AUDIT ALERT: DATA POISONING, DARK PATTERNS & REDOS DETECTION ACTIVE — " +
    "NON-ANOMALIES AND TRAPS ARE LOGGED LOUDLY AND TRACKED BY INSURER, DATE, MEDICAL CODE, AND REDOS/CARC PREVALENCE.";

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizePayload(raw) {
    const data = raw && typeof raw === "object" ? raw : {};
    const rows = Array.isArray(data.by_insurer_date_code)
      ? data.by_insurer_date_code
      : Array.isArray(data.rows)
        ? data.rows
        : [];

    const normalizedRows = rows.map((r) => ({
      trap_category: String(r.trap_category ?? "UNKNOWN"),
      signal_code: String(r.signal_code ?? "UNSPECIFIED"),
      insurer_name: String(r.insurer_name ?? "UNSPECIFIED_INSURER"),
      service_date: String(r.service_date ?? ""),
      medical_code: String(r.medical_code ?? ""),
      carc_code: String(r.carc_code ?? ""),
      hit_count: Number(r.hit_count ?? 0) || 0,
      redos_hit_count: Number(r.redos_hit_count ?? 0) || 0,
      carc_hit_count: Number(r.carc_hit_count ?? 0) || 0,
      last_detail: String(r.last_detail ?? "")
    }));

    const totals = data.totals && typeof data.totals === "object" ? data.totals : {};
    const totalHits =
      totals.total_hits !== undefined
        ? Number(totals.total_hits) || 0
        : normalizedRows.reduce((acc, r) => acc + r.hit_count, 0);
    const totalRedosHits =
      totals.total_redos_hits !== undefined
        ? Number(totals.total_redos_hits) || 0
        : normalizedRows.reduce((acc, r) => acc + r.redos_hit_count, 0);
    const totalCarcHits =
      totals.total_carc_hits !== undefined
        ? Number(totals.total_carc_hits) || 0
        : normalizedRows.reduce((acc, r) => acc + r.carc_hit_count, 0);

    return {
      bannerText: String(data.banner_text || PUBLIC_BANNER_TEXT).toUpperCase(),
      totals: {
        total_hits: totalHits,
        total_redos_hits: totalRedosHits,
        total_carc_hits: totalCarcHits
      },
      rows: normalizedRows
    };
  }

  function ensureStyles() {
    if (document.getElementById("dark-pattern-prevalence-styles")) return;
    const style = document.createElement("style");
    style.id = "dark-pattern-prevalence-styles";
    style.textContent = [
      ".dp-public-banner{background:#2b0909;color:#fff4f2;border:2px solid #ff5c5c;border-radius:8px;padding:12px 16px;margin:12px 0;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;line-height:1.4}",
      ".dp-prevalence-panel{background:#12161f;color:#eef2f7;border:1px solid #2b3548;border-radius:8px;padding:14px 16px;margin:12px 0}",
      ".dp-prevalence-header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}",
      ".dp-prevalence-title{margin:0;font-size:1.05rem}",
      ".dp-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}",
      ".dp-kpi-card{background:#1a2130;border:1px solid #2e3a52;border-radius:6px;padding:10px 12px}",
      ".dp-kpi-label{font-size:0.78rem;opacity:0.85;text-transform:uppercase}",
      ".dp-kpi-value{font-size:1.35rem;font-weight:700;margin-top:2px}",
      ".dp-filter-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}",
      ".dp-filter-input{background:#0c1017;color:#eef2f7;border:1px solid #39465e;border-radius:6px;padding:6px 10px;min-width:220px}",
      ".dp-table-wrap{overflow-x:auto}",
      ".dp-table{width:100%;border-collapse:collapse;font-size:0.88rem}",
      ".dp-table th,.dp-table td{border-bottom:1px solid #263042;padding:7px 8px;text-align:left;vertical-align:top}",
      ".dp-table th{background:#18202e;font-weight:600}"
    ].join("");
    document.head.appendChild(style);
  }

  function renderDarkPatternPrevalence(rawPayload, containerSelector) {
    ensureStyles();
    const state = normalizePayload(rawPayload);

    const mount =
      (containerSelector && document.querySelector(containerSelector)) ||
      document.getElementById("dark-pattern-prevalence-root") ||
      document.body;

    if (!mount) return state;

    let bannerEl = document.getElementById("public-audit-dark-pattern-banner");
    if (!bannerEl) {
      bannerEl = document.createElement("div");
      bannerEl.id = "public-audit-dark-pattern-banner";
      bannerEl.setAttribute("role", "alert");
      bannerEl.className = "dp-public-banner";
      mount.prepend(bannerEl);
    }
    bannerEl.textContent = state.bannerText;

    let panelEl = document.getElementById("dark-pattern-prevalence-panel");
    if (!panelEl) {
      panelEl = document.createElement("section");
      panelEl.id = "dark-pattern-prevalence-panel";
      panelEl.className = "dp-prevalence-panel";
      panelEl.setAttribute("aria-label", "Dark Pattern and ReDoS/CARC Prevalence Summary");
      bannerEl.insertAdjacentElement("afterend", panelEl);
    }

    const renderRowsHtml = (filteredRows) => {
      if (!filteredRows.length) {
        return '<tr><td colspan="8">No dark pattern or ReDoS/CARC hits recorded for the current filter.</td></tr>';
      }
      return filteredRows
        .map(
          (r) =>
            "<tr>" +
            `<td>${escapeHtml(r.insurer_name)}</td>` +
            `<td>${escapeHtml(r.service_date)}</td>` +
            `<td>${escapeHtml(r.medical_code)}</td>` +
            `<td>${escapeHtml(r.carc_code || "NONE")}</td>` +
            `<td>${escapeHtml(r.trap_category)} / ${escapeHtml(r.signal_code)}</td>` +
            `<td>${escapeHtml(r.hit_count)}</td>` +
            `<td>${escapeHtml(r.redos_hit_count)}</td>` +
            `<td>${escapeHtml(r.carc_hit_count)}</td>` +
            "</tr>"
        )
        .join("");
    };

    panelEl.innerHTML =
      '<div class="dp-prevalence-header">' +
      '<h2 class="dp-prevalence-title">Dark Pattern &amp; ReDoS / CARC Prevalence</h2>' +
      "</div>" +
      '<div class="dp-kpi-grid">' +
      `<div class="dp-kpi-card"><div class="dp-kpi-label">Total Trap Hits</div><div class="dp-kpi-value" id="dp-total-hits">${escapeHtml(state.totals.total_hits)}</div></div>` +
      `<div class="dp-kpi-card"><div class="dp-kpi-label">ReDoS Guard Hits</div><div class="dp-kpi-value" id="dp-total-redos">${escapeHtml(state.totals.total_redos_hits)}</div></div>` +
      `<div class="dp-kpi-card"><div class="dp-kpi-label">CARC / Denial Hits</div><div class="dp-kpi-value" id="dp-total-carc">${escapeHtml(state.totals.total_carc_hits)}</div></div>` +
      `<div class="dp-kpi-card"><div class="dp-kpi-label">Tracked Buckets</div><div class="dp-kpi-value" id="dp-total-buckets">${escapeHtml(state.rows.length)}</div></div>` +
      "</div>" +
      '<div class="dp-filter-row">' +
      '<input id="dp-prevalence-filter" class="dp-filter-input" type="search" placeholder="Filter by insurer, date, medical code, CARC, or trap..." />' +
      "</div>" +
      '<div class="dp-table-wrap">' +
      '<table class="dp-table" id="dark-pattern-prevalence-table">' +
      "<thead><tr>" +
      "<th>Insurer</th><th>Service Date</th><th>Medical Code</th><th>CARC</th>" +
      "<th>Pattern / Signal</th><th>Hits</th><th>ReDoS</th><th>CARC Hits</th>" +
      "</tr></thead>" +
      `<tbody id="dark-pattern-prevalence-tbody">${renderRowsHtml(state.rows)}</tbody>` +
      "</table></div>";

    const filterInput = document.getElementById("dp-prevalence-filter");
    const tbody = document.getElementById("dark-pattern-prevalence-tbody");
    if (filterInput && tbody) {
      filterInput.addEventListener("input", function () {
        const q = filterInput.value.trim().toLowerCase();
        if (!q) {
          tbody.innerHTML = renderRowsHtml(state.rows);
          return;
        }
        const matches = state.rows.filter((r) =>
          [
            r.insurer_name,
            r.service_date,
            r.medical_code,
            r.carc_code,
            r.trap_category,
            r.signal_code,
            r.last_detail
          ].some((fieldVal) => fieldVal.toLowerCase().includes(q))
        );
        tbody.innerHTML = renderRowsHtml(matches);
      });
    }

    return state;
  }

  function hydrateFromPage() {
    if (window.__DARK_PATTERN_PREVALENCE__) {
      renderDarkPatternPrevalence(window.__DARK_PATTERN_PREVALENCE__);
      return;
    }
    const scriptTag = document.getElementById("dark-pattern-prevalence-data");
    if (scriptTag && scriptTag.textContent) {
      try {
        renderDarkPatternPrevalence(JSON.parse(scriptTag.textContent));
        return;
      } catch (_err) {
        renderDarkPatternPrevalence({ by_insurer_date_code: [] });
        return;
      }
    }
    renderDarkPatternPrevalence({ by_insurer_date_code: [] });
  }

  window.renderDarkPatternPrevalence = renderDarkPatternPrevalence;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydrateFromPage, { once: true });
  } else {
    hydrateFromPage();
  }
})();
