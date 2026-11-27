export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fmt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
export function daysUntil(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(y, m - 1, d), n = new Date();
  n.setHours(0, 0, 0, 0);
  return Math.round((+t - +n) / 86400000);
}
export function calcStreak(days: Record<string, { m: number; s: number }>) {
  const d = new Date();
  if (!days[dayKey(d)]?.s) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d)]?.s > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const hm = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} س ${min % 60 ? `${min % 60} د` : ""}` : `${min} د`);
