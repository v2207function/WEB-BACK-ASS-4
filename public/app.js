/* global Chart */

const fieldSelect = document.getElementById("fieldSelect");
const fieldHint = document.getElementById("fieldHint");
const chartSubtitle = document.getElementById("chartSubtitle");

const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");

const loadBtn = document.getElementById("loadBtn");
const csvBtn = document.getElementById("csvBtn");

const statusEl = document.getElementById("status");
const footerLeft = document.getElementById("footerLeft");

const avgEl = document.getElementById("avg");
const minEl = document.getElementById("min");
const maxEl = document.getElementById("max");
const stdEl = document.getElementById("stdDev");

const spinner = document.getElementById("spinner");
const btnText = document.getElementById("btnText");

const apiDot = document.getElementById("apiDot");
const apiText = document.getElementById("apiText");

const themeSwitch = document.getElementById("themeSwitch");
const themeLabel = document.getElementById("themeLabel");

let chart;

// ✅ stored last loaded data for CSV download
let lastLoaded = {
  meta: null,
  start: null,
  end: null,
  points: []
};

// Default last 7 days
const today = new Date();
const prior = new Date(today);
prior.setDate(today.getDate() - 7);
startDate.valueAsDate = prior;
endDate.valueAsDate = today;

function setBusy(isBusy){
  loadBtn.disabled = isBusy;
  spinner.style.display = isBusy ? "inline-block" : "none";
  btnText.textContent = isBusy ? "Working…" : "Load & Analyze";
}

function setStatus(msg, type){
  statusEl.classList.remove("ok","err");
  if(type) statusEl.classList.add(type);
  statusEl.textContent = msg;
  footerLeft.textContent = msg;
}

function setMetrics(m){
  avgEl.textContent = (m && m.avg !== undefined) ? m.avg : "—";
  minEl.textContent = (m && m.min !== undefined) ? m.min : "—";
  maxEl.textContent = (m && m.max !== undefined) ? m.max : "—";
  stdEl.textContent = (m && m.stdDev !== undefined) ? m.stdDev : "—";
}

function getFieldMeta(){
  const opt = fieldSelect.options[fieldSelect.selectedIndex];
  return {
    key: fieldSelect.value,
    label: opt.dataset.label || fieldSelect.value,
    unit: opt.dataset.unit || "",
    desc: opt.dataset.desc || ""
  };
}

function updateFieldHint(){
  const m = getFieldMeta();
  const u = m.unit ? ` (${m.unit})` : "";
  const d = m.desc ? ` — ${m.desc}` : "";
  fieldHint.textContent = `Selected: ${m.label}${u}${d}`;
  chartSubtitle.textContent = `Showing ${m.label}${u} over time.`;
}
fieldSelect.addEventListener("change", updateFieldHint);
updateFieldHint();

async function fetchJson(url){
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if(!res.ok){
    const msg = body.error || body.message || ("Request failed: " + res.status);
    throw new Error(msg);
  }
  return body;
}

function chartColors(){
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  return {
    tick: isLight ? "rgba(10,15,40,.60)" : "rgba(255,255,255,.55)",
    grid: getComputedStyle(document.documentElement).getPropertyValue("--grid").trim(),
    legend: isLight ? "rgba(10,15,40,.72)" : "rgba(255,255,255,.78)",
    tooltipBg: getComputedStyle(document.documentElement).getPropertyValue("--tooltipBg").trim(),
    tooltipText: isLight ? "rgba(10,15,40,.90)" : "rgba(255,255,255,.88)",
    tooltipTitle: isLight ? "rgba(10,15,40,.95)" : "rgba(255,255,255,.95)",
    tooltipBorder: isLight ? "rgba(10,15,40,.12)" : "rgba(255,255,255,.14)"
  };
}

function renderChart(fieldKey, points){
  const meta = getFieldMeta();
  const displayName = meta.unit ? `${meta.label} (${meta.unit})` : meta.label;
  const yAxisTitle = displayName;

  const labels = points.map(p => new Date(p.timestamp).toLocaleString());
  const values = points.map(p => p[fieldKey]);
  const c = chartColors();

  const ctx = document.getElementById("chart");
  if(chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: displayName,
        data: values,
        pointRadius: 2.5,
        pointHoverRadius: 5,
        borderWidth: 2,
        tension: 0.28,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: true, labels: { color: c.legend } },
        tooltip: {
          backgroundColor: c.tooltipBg,
          borderColor: c.tooltipBorder,
          borderWidth: 1,
          titleColor: c.tooltipTitle,
          bodyColor: c.tooltipText
        }
      },
      scales: {
        x: {
          ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 8, color: c.tick },
          grid: { color: c.grid }
        },
        y: {
          ticks: { color: c.tick },
          grid: { color: c.grid },
          title: {
            display: true,
            text: yAxisTitle,
            color: c.legend,
            font: { size: 12, weight: "600" }
          }
        }
      }
    }
  });
}

function applyTheme(theme){
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);

  const isLight = theme === "light";
  themeLabel.textContent = "Theme: " + (isLight ? "Light" : "Dark");
  themeSwitch.setAttribute("aria-checked", String(isLight));

  if(chart){
    const c = chartColors();
    chart.options.scales.x.ticks.color = c.tick;
    chart.options.scales.y.ticks.color = c.tick;
    chart.options.scales.x.grid.color = c.grid;
    chart.options.scales.y.grid.color = c.grid;
    chart.options.plugins.legend.labels.color = c.legend;
    chart.options.plugins.tooltip.backgroundColor = c.tooltipBg;
    chart.options.plugins.tooltip.borderColor = c.tooltipBorder;
    chart.options.plugins.tooltip.titleColor = c.tooltipTitle;
    chart.options.plugins.tooltip.bodyColor = c.tooltipText;
    chart.options.scales.y.title.color = c.legend;
    chart.update();
  }
}

function toggleTheme(){
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
}

(function initTheme(){
  const saved = localStorage.getItem("theme");
  if(saved === "light" || saved === "dark"){
    applyTheme(saved);
    return;
  }
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(prefersLight ? "light" : "dark");
})();

themeSwitch.addEventListener("click", toggleTheme);
themeSwitch.addEventListener("keydown", (e) => {
  if(e.key === "Enter" || e.key === " "){
    e.preventDefault();
    toggleTheme();
  }
});

// API status check
(async () => {
  try {
    await fetchJson("/health");
    apiDot.style.background = "var(--good)";
    apiText.textContent = "API: online";
  } catch {
    apiDot.style.background = "var(--bad)";
    apiText.textContent = "API: not responding";
  }
})();

// ✅ CSV helpers
function escapeCsv(val){
  if(val === null || val === undefined) return "";
  const s = String(val);
  // escape quotes and wrap if needed
  const mustWrap = /[",\n]/.test(s);
  const escaped = s.replace(/"/g, '""');
  return mustWrap ? `"${escaped}"` : escaped;
}

function buildCsv(meta, start, end, points){
  const nice = meta.unit ? `${meta.label} (${meta.unit})` : meta.label;
  const headerInfo = [
    ["FieldKey", meta.key],
    ["FieldLabel", nice],
    ["StartDate", start],
    ["EndDate", end],
    ["GeneratedAt", new Date().toISOString()]
  ];

  // Comment-style header lines (safe for Excel too)
  const lines = [];
  lines.push(`# Analytical Platform Export`);
  headerInfo.forEach(([k,v]) => lines.push(`# ${k}: ${v}`));
  lines.push(""); // blank line

  // Data table header
  lines.push(["timestamp_iso", "timestamp_local", meta.key].map(escapeCsv).join(","));

  // Rows
  points.forEach(p => {
    const iso = new Date(p.timestamp).toISOString();
    const local = new Date(p.timestamp).toLocaleString();
    const value = p[meta.key];
    lines.push([iso, local, value].map(escapeCsv).join(","));
  });

  return lines.join("\n");
}

function downloadTextFile(filename, content){
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

csvBtn.addEventListener("click", () => {
  if(!lastLoaded.points || lastLoaded.points.length === 0){
    setStatus("No data loaded yet. Click “Load & Analyze” first.", "err");
    return;
  }

  const meta = lastLoaded.meta;
  const s = lastLoaded.start;
  const e = lastLoaded.end;

  const csv = buildCsv(meta, s, e, lastLoaded.points);

  const safeLabel = (meta.label || meta.key).replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "");
  const filename = `measurements_${safeLabel}_${s}_to_${e}.csv`;

  downloadTextFile(filename, csv);
  setStatus(`Downloaded CSV (${lastLoaded.points.length} rows).`, "ok");
});

// Load button
loadBtn.addEventListener("click", async () => {
  const meta = getFieldMeta();
  const fieldKey = meta.key;
  const s = startDate.value;
  const e = endDate.value;

  if(!s || !e){
    setStatus("Please choose both start and end date.", "err");
    return;
  }

  setBusy(true);
  csvBtn.disabled = true;
  setStatus("Loading data…");

  try{
    const dataUrl = `/api/measurements?field=${encodeURIComponent(fieldKey)}&start_date=${s}&end_date=${e}`;
    const metricUrl = `/api/measurements/metrics?field=${encodeURIComponent(fieldKey)}&start_date=${s}&end_date=${e}`;

    const [data, metrics] = await Promise.all([fetchJson(dataUrl), fetchJson(metricUrl)]);

    setMetrics(metrics);
    renderChart(fieldKey, data);

    // store for CSV export
    lastLoaded = { meta, start: s, end: e, points: data };
    csvBtn.disabled = data.length === 0;

    const nice = meta.unit ? `${meta.label} (${meta.unit})` : meta.label;
    setStatus(`Loaded ${data.length} points for ${nice}.`, "ok");
  } catch(err){
    setMetrics(null);
    lastLoaded = { meta: null, start: null, end: null, points: [] };
    csvBtn.disabled = true;
    if(chart) chart.destroy();
    setStatus("Error: " + err.message, "err");
  } finally{
    setBusy(false);
  }
});
