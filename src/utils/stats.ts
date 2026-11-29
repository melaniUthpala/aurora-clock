import { HistoryEntry } from '../types/history';
import { dateKey } from './timeFormatter';

export function computeStats(history: HistoryEntry[]) {
  const finals = history.filter((h) => h.outcome !== 'snoozed');
  const dismissed = history.filter((h) => h.outcome === 'dismissed');
  const snoozes = history.filter((h) => h.outcome === 'snoozed');
  const days = new Set(history.map((h) => dateKey(new Date(h.at)))).size || 1;
  const wakeRate = finals.length ? Math.round((dismissed.length / finals.length) * 100) : 0;
  const mins = dismissed.map((h) => { const d = new Date(h.at); return d.getHours() * 60 + d.getMinutes(); });
  const avg = mins.length ? mins.reduce((a, b) => a + b, 0) / mins.length : 0;
  const dev = mins.length ? Math.sqrt(mins.reduce((a, b) => a + (b - avg) ** 2, 0) / mins.length) : 0;
  const avgReaction = dismissed.length ? Math.round(dismissed.reduce((a, b) => a + b.ringSeconds, 0) / dismissed.length) : 0;
  return {
    wakeRate, avgReaction, total: history.length,
    snoozePerDay: snoozes.length / days,
    avgDismissMinutes: mins.length ? Math.round(avg) : null,
    deviation: Math.round(dev),
  };
}

export function computeStreak(history: HistoryEntry[]) {
  const good = new Set(history.filter((h) => h.outcome === 'dismissed').map((h) => dateKey(new Date(h.at))));
  const bad = new Set(history.filter((h) => h.outcome === 'missed' || h.outcome === 'stopped').map((h) => dateKey(new Date(h.at))));
  const d = new Date();
  if (!good.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (good.has(dateKey(d)) && !bad.has(dateKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
