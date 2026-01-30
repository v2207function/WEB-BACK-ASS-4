export function parseISODate(value) {
  if (!value || typeof value !== "string") return null;
  // Strict YYYY-MM-DD
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(value);
  if (!m) return null;
  const dt = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export function toDayRange(start, end) {
  // Ensure start <= end
  const s = new Date(start);
  const e = new Date(end);
  if (s > e) {
    return { startDt: new Date(e), endDt: endOfDayUTC(s) };
  }
  return { startDt: startOfDayUTC(s), endDt: endOfDayUTC(e) };
}

function startOfDayUTC(dt) {
  const d = new Date(dt);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
function endOfDayUTC(dt) {
  const d = new Date(dt);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

export function isValidField(field) {
  return ["field1", "field2", "field3"].includes(field);
}

export function computeMetrics(values) {
  const n = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / n;
  const min = Math.min(...values);
  const max = Math.max(...values);

  // population std dev
  const variance = values.reduce((acc, x) => acc + Math.pow(x - avg, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  const round = (x) => Math.round(x * 1000) / 1000;

  return {
    count: n,
    avg: round(avg),
    min: round(min),
    max: round(max),
    stdDev: round(stdDev)
  };
}
