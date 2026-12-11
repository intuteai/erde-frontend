/* ── Calendar helpers for the 30-day charts ────────────────────────────────────
   The daily endpoints return only days that have data. Plotting those rows
   directly spaced the dates unevenly and drew a smooth line straight across
   idle days. Instead build one point per calendar day: a day with no data is
   null (a gap in the line), a day with a real value — including a real 0 —
   is plotted. */
const pad2 = (n) => String(n).padStart(2, "0");
const localDayKey = (v) => {
  const d = new Date(v);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

/** One point per day for the last `days` days (oldest first); y is null when there is no value. */
export function calendarSeries(rows, pick, days = 31) {
  const byDay = new Map((rows || []).map((r) => [localDayKey(r.day), r]));
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - i));
    const row = byDay.get(localDayKey(d));
    const v = row ? pick(row) : null;
    return { day: d.toISOString(), y: v == null || v === "" || isNaN(Number(v)) ? null : Number(v) };
  });
}

/** Most recent row (rows are newest first) with at least one of `fields` filled in. */
export function latestRowWith(rows, fields) {
  return (rows || []).find((r) => fields.some((f) => r[f] != null)) || null;
}

/** "10 Dec" (or "10 Dec 2026" with year: true) for a day value from the API or a picked date. */
export function shortDay(v, { year = false } = {}) {
  if (!v) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00`) : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
}
