export const pad = (n: number) => String(n).padStart(2, '0');
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon … Sun

export function formatHM(h: number, m: number, use24: boolean) {
  if (use24) return { time: `${pad(h)}:${pad(m)}`, suffix: '' };
  const hh = h % 12 === 0 ? 12 : h % 12;
  return { time: `${pad(hh)}:${pad(m)}`, suffix: h >= 12 ? 'PM' : 'AM' };
}
export const formatHMString = (h: number, m: number, use24: boolean) => {
  const f = formatHM(h, m, use24);
  return f.suffix ? `${f.time} ${f.suffix}` : f.time;
};

export function daysLabel(days: number[]) {
  if (days.length === 0) return 'Once';
  if (days.length === 7) return 'Every day';
  const s = [...days].sort((a, b) => a - b).join();
  if (s === '1,2,3,4,5') return 'Mon – Fri';
  if (s === '0,6') return 'Sat, Sun';
  return WEEK_ORDER.filter((d) => days.includes(d)).map((d) => DAY_SHORT[d]).join(', ');
}

export function nextOccurrence(a: { hour: number; minute: number; days: number[] }, from = new Date()): Date | null {
  for (let i = 0; i <= 7; i++) {
    const c = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, a.hour, a.minute, 0, 0);
    if (c.getTime() <= from.getTime()) continue;
    if (a.days.length === 0 || a.days.includes(c.getDay())) return c;
  }
  return null;
}

export function formatCountdown(ms: number) {
  const mins = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatStopwatch(ms: number) {
  const total = Math.max(0, ms);
  const cs = Math.floor(total / 10) % 100;
  const s = Math.floor(total / 1000) % 60;
  const m = Math.floor(total / 60000) % 60;
  const h = Math.floor(total / 3600000);
  return { main: h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`, cs: pad(cs) };
}
export const formatLap = (ms: number) => { const f = formatStopwatch(ms); return `${f.main}.${f.cs}`; };

export function splitTimer(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return { h: Math.floor(total / 3600), m: Math.floor(total / 60) % 60, s: total % 60 };
}

export const dateKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export const formatDateLong = (d: Date) => `${DAY_FULL[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;

export function dayLabel(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  const base = `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
  if (dateKey(d) === dateKey(today)) return `Today, ${base}`;
  if (dateKey(d) === dateKey(y)) return `Yesterday, ${base}`;
  return `${DAY_FULL[d.getDay()]}, ${base}`;
}
