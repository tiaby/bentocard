import { getTheme, THEMES } from "./themes.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJson(val) {
  return JSON.stringify(val)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

function safeUrl(raw) {
  try {
    const u = new URL(String(raw ?? ""));
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "#";
  } catch {
    return "#";
  }
}

function renderCardContent(card) {
  const type = card.type || "list";

  if (type === "kpi") {
    const items = Array.isArray(card.items) ? card.items : [];
    return `<div class="kpi-grid">${items
      .map(
        (it) => `<div class="kpi-item">
          <div class="kpi-label">${esc(it.label)}</div>
          <div class="kpi-val">${esc(it.value)}</div>
          ${it.note ? `<div class="kpi-note">${esc(it.note)}</div>` : ""}
        </div>`
      )
      .join("")}</div>`;
  }

  if (type === "compare") {
    const cols = Array.isArray(card.columns) ? card.columns : [];
    const rows = Array.isArray(card.rows) ? card.rows : [];
    return `<div class="table-wrap"><table>
      <thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${rows
        .map((r) => `<tr>${r.map((cell, i) => `<td class="${i === 0 ? "row-head" : ""}">${esc(cell)}</td>`).join("")}</tr>`)
        .join("")}</tbody>
    </table></div>`;
  }

  if (type === "proscons") {
    const pros = Array.isArray(card.pros) ? card.pros : [];
    const cons = Array.isArray(card.cons) ? card.cons : [];
    return `<div class="pc-grid">
      <div class="pc-col pc-pro">
        <div class="pc-head">Pros</div>
        <ul>${pros.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      </div>
      <div class="pc-col pc-con">
        <div class="pc-head">Cons / Risks</div>
        <ul>${cons.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      </div>
    </div>`;
  }

  if (type === "steps" || type === "timeline") {
    const items = Array.isArray(card.items) ? card.items : [];
    return `<ol class="steps-list">${items
      .map((it) => {
        if (typeof it === "string") return `<li><span>${esc(it)}</span></li>`;
        return `<li>
          <div class="step-title">${esc(it.title || it.step || "")}</div>
          ${it.detail ? `<div class="step-detail">${esc(it.detail)}</div>` : ""}
        </li>`;
      })
      .join("")}</ol>`;
  }

  if (type === "callout" || type === "verdict") {
    const tone = ["good", "warn", "bad", "accent"].includes(card.tone) ? card.tone : "accent";
    return `<div class="callout tone-${tone}">
      <div class="callout-text">${esc(card.text || card.body || "")}</div>
      ${card.sub ? `<div class="callout-sub">${esc(card.sub)}</div>` : ""}
    </div>`;
  }

  // default: list / summary
  const items = Array.isArray(card.items) ? card.items : [];
  const bodyHtml = card.text ? `<p class="card-text">${esc(card.text)}</p>` : "";
  const listHtml = items.length
    ? `<ul class="bullet-list">${items
        .map((it) => {
          if (typeof it === "string") return `<li>${esc(it)}</li>`;
          return `<li><strong>${esc(it.label || "")}</strong>${it.value ? `: ${esc(it.value)}` : ""}</li>`;
        })
        .join("")}</ul>`
    : "";
  return bodyHtml + listHtml;
}

export function renderHtml(spec, options = {}) {
  const themeName = options.theme || spec.theme || "bento";
  const t = getTheme(themeName);
  const title = spec.title || "BentoCard";
  const subtitle = spec.subtitle || "";
  const kicker = spec.kicker || "BENTO CARD";
  const takeaway = spec.takeaway || "";
  const dateStr = spec.date || new Date().toISOString().slice(0, 10);
  const sources = Array.isArray(spec.sources) ? spec.sources : [];
  const cards = Array.isArray(spec.cards) ? spec.cards : [];
  const themeOptions = Object.keys(THEMES)
    .map((k) => `<option value="${k}"${k === t.name ? " selected" : ""}>${esc(THEMES[k].label)}</option>`)
    .join("");

  const cardsHtml = cards
    .map((card) => {
      const span = card.span === 2 || card.wide ? "span-2" : "";
      const badge = card.badge ? `<span class="badge">${esc(card.badge)}</span>` : "";
      return `<section class="card ${span}">
        <div class="card-head">
          <h2>${esc(card.title || "")}</h2>
          ${badge}
        </div>
        <div class="card-body">${renderCardContent(card)}</div>
      </section>`;
    })
    .join("\n");

  const sourcesHtml = sources.length
    ? `<div class="sources">
        <span class="sources-label">Sources:</span>
        ${sources
          .map((s) =>
            typeof s === "string"
              ? `<span>${esc(s)}</span>`
              : `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label || s.url)}</a>`
          )
          .join(" · ")}
      </div>`
    : "";

  const serializedThemes = safeJson(THEMES);
  const plainTextSummary = [
    title,
    takeaway ? `Takeaway: ${takeaway}` : "",
    ...cards.map((c) => `- ${c.title}: ${c.text || (c.items || []).map((x) => (typeof x === "string" ? x : `${x.label || x.title}: ${x.value || x.detail || ""}`)).join(" / ")}`)
  ]
    .filter(Boolean)
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<style>
  :root {
    --bg: ${t.bg};
    --surface: ${t.surface};
    --surface-alt: ${t.surfaceAlt};
    --border: ${t.border};
    --text: ${t.text};
    --muted: ${t.muted};
    --accent: ${t.accent};
    --accent-soft: ${t.accentSoft};
    --good: ${t.good};
    --good-soft: ${t.goodSoft};
    --warn: ${t.warn};
    --warn-soft: ${t.warnSoft};
    --bad: ${t.bad};
    --bad-soft: ${t.badSoft};
    --font-sans: ${t.fontSans};
    --font-mono: ${t.fontMono};
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-sans);
    line-height: 1.5;
    padding: 24px 16px 48px;
  }
  .shell {
    max-width: 980px;
    margin: 0 auto;
  }
  .toolbar {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .toolbar select, .toolbar button {
    font: inherit;
    font-size: 12px;
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
  }
  .toolbar button:hover { border-color: var(--accent); }
  .hero {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
    margin-bottom: 14px;
  }
  .hero-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    color: var(--muted);
    text-transform: uppercase;
  }
  .kicker {
    color: var(--accent);
    background: var(--accent-soft);
    padding: 3px 8px;
    border-radius: 999px;
    font-weight: 700;
  }
  h1 {
    margin: 0 0 8px;
    font-size: clamp(22px, 3.2vw, 30px);
    line-height: 1.22;
    letter-spacing: -0.02em;
  }
  .subtitle {
    margin: 0;
    color: var(--muted);
    font-size: 15px;
  }
  .takeaway {
    margin-top: 16px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--accent-soft);
    border-left: 3px solid var(--accent);
    font-size: 14px;
    font-weight: 500;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .span-2 { grid-column: span 2; }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .card-head h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .badge {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--surface-alt);
    border: 1px solid var(--border);
    color: var(--muted);
  }
  .card-text { margin: 0; font-size: 14px; }
  .bullet-list { margin: 0; padding-left: 18px; font-size: 14px; display: flex; flex-direction: column; gap: 6px; }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 10px;
  }
  .kpi-item {
    background: var(--surface-alt);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px;
  }
  .kpi-label { font-size: 12px; color: var(--muted); }
  .kpi-val { font-size: 20px; font-weight: 700; margin-top: 2px; font-family: var(--font-mono); }
  .kpi-note { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--border); }
  th { font-size: 12px; color: var(--muted); font-weight: 600; background: var(--surface-alt); }
  td.row-head { font-weight: 600; }
  .pc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .pc-col { border-radius: 10px; padding: 12px 14px; font-size: 13px; }
  .pc-pro { background: var(--good-soft); }
  .pc-con { background: var(--bad-soft); }
  .pc-head { font-weight: 700; margin-bottom: 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; }
  .pc-pro .pc-head { color: var(--good); }
  .pc-con .pc-head { color: var(--bad); }
  .pc-col ul { margin: 0; padding-left: 16px; display: flex; flex-direction: column; gap: 4px; }
  .steps-list { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
  .step-title { font-weight: 600; }
  .step-detail { font-size: 13px; color: var(--muted); }
  .callout { padding: 12px 14px; border-radius: 10px; font-size: 14px; }
  .tone-accent { background: var(--accent-soft); border-left: 3px solid var(--accent); }
  .tone-good { background: var(--good-soft); border-left: 3px solid var(--good); }
  .tone-warn { background: var(--warn-soft); border-left: 3px solid var(--warn); }
  .tone-bad { background: var(--bad-soft); border-left: 3px solid var(--bad); }
  .callout-text { font-weight: 600; }
  .callout-sub { font-size: 13px; color: var(--muted); margin-top: 4px; }
  .footer {
    margin-top: 16px;
    padding: 12px 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: var(--muted);
  }
  .sources a { color: var(--accent); text-decoration: none; }
  .sources a:hover { text-decoration: underline; }
  @media (max-width: 700px) {
    .grid { grid-template-columns: 1fr; }
    .span-2 { grid-column: span 1; }
    .pc-grid { grid-template-columns: 1fr; }
  }
  @media print {
    body { background: #fff; padding: 0; }
    .toolbar { display: none; }
    .card, .hero { break-inside: avoid; }
  }
</style>
</head>
<body>
  <main class="shell">
    <div class="toolbar">
      <select id="themeSelect" aria-label="Theme">${themeOptions}</select>
      <button type="button" id="copyBtn">Copy text summary</button>
      <button type="button" onclick="window.print()">Print / Save PDF</button>
    </div>

    <header class="hero">
      <div class="hero-top">
        <span class="kicker">${esc(kicker)}</span>
        <span>${esc(dateStr)}</span>
      </div>
      <h1>${esc(title)}</h1>
      ${subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : ""}
      ${takeaway ? `<div class="takeaway">${esc(takeaway)}</div>` : ""}
    </header>

    <div class="grid">
      ${cardsHtml}
    </div>

    <footer class="footer">
      ${sourcesHtml || "<span>Self-contained single-file brief</span>"}
      <span>Built with <a href="https://github.com/tiaby/bentocard" target="_blank" rel="noopener"><strong>BentoCard</strong></a> · zero API runtime</span>
    </footer>
  </main>
  <script>
    const THEMES = ${serializedThemes};
    const SUMMARY_TEXT = ${safeJson(plainTextSummary)};
    document.getElementById("themeSelect").addEventListener("change", (e) => {
      const t = THEMES[e.target.value];
      if (!t) return;
      const r = document.documentElement.style;
      r.setProperty("--bg", t.bg);
      r.setProperty("--surface", t.surface);
      r.setProperty("--surface-alt", t.surfaceAlt);
      r.setProperty("--border", t.border);
      r.setProperty("--text", t.text);
      r.setProperty("--muted", t.muted);
      r.setProperty("--accent", t.accent);
      r.setProperty("--accent-soft", t.accentSoft);
      r.setProperty("--good", t.good);
      r.setProperty("--good-soft", t.goodSoft);
      r.setProperty("--warn", t.warn);
      r.setProperty("--warn-soft", t.warnSoft);
      r.setProperty("--bad", t.bad);
      r.setProperty("--bad-soft", t.badSoft);
      r.setProperty("--font-sans", t.fontSans);
    });
    document.getElementById("copyBtn").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(SUMMARY_TEXT);
        e.target.textContent = "Copied!";
        setTimeout(() => { e.target.textContent = "Copy text summary"; }, 1500);
      } catch {
        e.target.textContent = "Copy failed";
      }
    });
  </script>
</body>
</html>`;
}
