import { formatHM, pad } from './timeFormatter';

export type TzParts = { y: number; m: number; d: number; h: number; mi: number; s: number };

export function tzParts(date: Date, tz: string): TzParts {
  try {
    const f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
    const o: Record<string, number> = {};
    f.formatToParts(date).forEach((p) => { if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10); });
    return { y: o.year, m: o.month, d: o.day, h: (o.hour ?? 0) % 24, mi: o.minute ?? 0, s: o.second ?? 0 };
  } catch {
    return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), h: date.getHours(), mi: date.getMinutes(), s: date.getSeconds() };
  }
}

export function offsetMinutes(date: Date, tz: string) {
  const p = tzParts(date, tz);
  const asUTC = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
  return Math.round((asUTC - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

export function diffLabel(date: Date, tz: string, homeTz: string) {
  const diff = offsetMinutes(date, tz) - offsetMinutes(date, homeTz);
  if (diff === 0) return 'Same time';
  const a = Math.abs(diff);
  const h = Math.floor(a / 60), m = a % 60;
  return `${diff > 0 ? '+' : '-'}${h}h${m ? ` ${m}m` : ''}`;
}

export function utcLabel(date: Date, tz: string) {
  const o = offsetMinutes(date, tz);
  const a = Math.abs(o);
  return `UTC${o >= 0 ? '+' : '-'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

export function relativeDay(date: Date, tz: string, homeTz: string) {
  const a = tzParts(date, tz), b = tzParts(date, homeTz);
  const diff = Math.round((Date.UTC(a.y, a.m - 1, a.d) - Date.UTC(b.y, b.m - 1, b.d)) / 86400000);
  return diff === 0 ? 'Today' : diff > 0 ? 'Tomorrow' : 'Yesterday';
}

export function formatInTz(date: Date, tz: string, use24: boolean) {
  const p = tzParts(date, tz);
  return formatHM(p.h, p.mi, use24);
}

export function dayPeriod(h: number): { label: string; sun: boolean } {
  if (h < 5) return { label: 'DEEP NIGHT', sun: false };
  if (h < 8) return { label: 'DAWN', sun: true };
  if (h < 12) return { label: 'MORNING', sun: true };
  if (h < 14) return { label: 'MIDDAY', sun: true };
  if (h < 18) return { label: 'AFTERNOON', sun: true };
  if (h < 21) return { label: 'EVENING', sun: false };
  return { label: 'NIGHT', sun: false };
}
