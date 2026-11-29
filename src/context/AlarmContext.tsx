import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alarm } from '../types/alarm';
import { HistoryEntry, Outcome } from '../types/history';
import { getJSON, setJSON } from '../services/StorageService';
import { cancelAlarm, cancelSnooze, scheduleSnooze, syncAlarms } from '../services/AlarmManager';
import { navigationRef } from '../navigation/navigationRef';
import { useTheme } from './ThemeContext';
import { dateKey } from '../utils/timeFormatter';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const base = { sound: 'chime' as const, volume: 0.8, rampSeconds: 60, vibrate: true, snoozeMinutes: 5, maxSnoozes: 3 };
export const newAlarmTemplate = (): Omit<Alarm, 'id'> => ({
  ...base, hour: 6, minute: 30, days: [1, 2, 3, 4, 5], label: 'New alarm', icon: 'sunny-outline', challenge: 'slide', enabled: true,
});
const defaultAlarms = (): Alarm[] => [
  { ...base, id: 'a1', hour: 6, minute: 30, days: [1, 2, 3, 4, 5], label: 'Work & Routine', icon: 'briefcase-outline', challenge: 'math', enabled: true },
  { ...base, id: 'a2', hour: 7, minute: 15, days: [1, 3, 5], label: 'Morning Gym & Run', icon: 'barbell-outline', challenge: 'shake', enabled: true, snoozeMinutes: 10 },
  { ...base, id: 'a3', hour: 9, minute: 0, days: [0, 6], label: 'Weekend Chill & Relax', icon: 'bed-outline', challenge: 'orb', enabled: false },
];

interface Ctx {
  alarms: Alarm[]; history: HistoryEntry[]; ready: boolean; ringingId: string | null;
  addAlarm: (a: Omit<Alarm, 'id'>) => string;
  updateAlarm: (a: Alarm) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  fireAlarm: (id: string) => void;
  setRinging: (id: string | null) => void;
  snoozeAlarm: (a: Alarm, ringSeconds: number) => boolean;
  completeAlarm: (a: Alarm, outcome: Exclude<Outcome, 'snoozed'>, info: { ringSeconds: number; detail?: string }) => void;
  snoozeCount: (id: string) => number;
  clearHistory: () => void;
}
const AlarmContext = createContext<Ctx>(null as unknown as Ctx);

function goRing(id: string, tries = 0) {
  if (navigationRef.isReady()) navigationRef.navigate('AlarmRing', { alarmId: id });
  else if (tries < 24) setTimeout(() => goRing(id, tries + 1), 250);
}

export function AlarmProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useTheme();
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [ready, setReady] = useState(false);
  const [ringingId, setRingingId] = useState<string | null>(null);

  const alarmsRef = useRef<Alarm[]>([]);
  const ringingRef = useRef<string | null>(null);
  const snoozes = useRef<Record<string, { until: number | null; count: number }>>({});
  const fired = useRef<Record<string, string>>({});
  alarmsRef.current = alarms;

  useEffect(() => {
    (async () => {
      const a = await getJSON<Alarm[] | null>('alarms', null);
      const h = await getJSON<HistoryEntry[]>('history', []);
      setAlarms(a ?? defaultAlarms());
      setHistory(h);
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (ready) { setJSON('alarms', alarms); syncAlarms(alarms); } }, [alarms, ready]);
  useEffect(() => { if (ready) setJSON('history', history); }, [history, ready]);
  useEffect(() => {
    if (ready && settings.autoClearLogs) {
      const cutoff = Date.now() - 90 * 86400000;
      setHistory((h) => (h.some((e) => e.at < cutoff) ? h.filter((e) => e.at >= cutoff) : h));
    }
  }, [ready, settings.autoClearLogs]);

  const setRinging = useCallback((id: string | null) => { ringingRef.current = id; setRingingId(id); }, []);

  const fireAlarm = useCallback((id: string) => {
    if (ringingRef.current) return;
    if (!alarmsRef.current.find((a) => a.id === id)) return;
    goRing(id);
  }, []);

  // In-app ticker: rings the alarm full screen while the app is running (scheduled notifications cover the background).
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      if (ringingRef.current) return;
      const now = new Date();
      for (const [aid, s] of Object.entries(snoozes.current)) {
        if (s.until && now.getTime() >= s.until) { s.until = null; fireAlarm(aid); return; }
      }
      const key = `${dateKey(now)}-${now.getHours()}-${now.getMinutes()}`;
      for (const a of alarmsRef.current) {
        if (!a.enabled || a.hour !== now.getHours() || a.minute !== now.getMinutes()) continue;
        if (a.days.length && !a.days.includes(now.getDay())) continue;
        if (fired.current[a.id] === key) continue;
        fired.current[a.id] = key;
        fireAlarm(a.id);
        return;
      }
    }, 1000);
    return () => clearInterval(id);
  }, [ready, fireAlarm]);

  const log = useCallback((a: Alarm, outcome: Outcome, ringSeconds: number, detail?: string) => {
    setHistory((h) => [{ id: uid(), alarmId: a.id, label: a.label, hour: a.hour, minute: a.minute, at: Date.now(), outcome, detail, ringSeconds }, ...h].slice(0, 500));
  }, []);

  const value = useMemo<Ctx>(() => ({
    alarms, history, ready, ringingId,
    addAlarm: (a) => { const id = uid(); setAlarms((l) => [...l, { ...a, id }]); return id; },
    updateAlarm: (a) => setAlarms((l) => l.map((x) => (x.id === a.id ? a : x))),
    deleteAlarm: (id) => { setAlarms((l) => l.filter((x) => x.id !== id)); delete snoozes.current[id]; cancelAlarm(id); },
    toggleAlarm: (id) => setAlarms((l) => l.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x))),
    fireAlarm, setRinging,
    snoozeCount: (id) => snoozes.current[id]?.count ?? 0,
    snoozeAlarm: (a, ringSeconds) => {
      const cur = snoozes.current[a.id] ?? { until: null, count: 0 };
      if (cur.count >= a.maxSnoozes) return false;
      snoozes.current[a.id] = { until: Date.now() + a.snoozeMinutes * 60000, count: cur.count + 1 };
      scheduleSnooze(a, a.snoozeMinutes);
      log(a, 'snoozed', ringSeconds, `Snoozed +${a.snoozeMinutes}m`);
      return true;
    },
    completeAlarm: (a, outcome, info) => {
      delete snoozes.current[a.id];
      cancelSnooze(a.id);
      log(a, outcome, info.ringSeconds, info.detail);
      if (a.days.length === 0) setAlarms((l) => l.map((x) => (x.id === a.id ? { ...x, enabled: false } : x)));
    },
    clearHistory: () => setHistory([]),
  }), [alarms, history, ready, ringingId, fireAlarm, setRinging, log]);

  return <AlarmContext.Provider value={value}>{children}</AlarmContext.Provider>;
}
export const useAlarms = () => useContext(AlarmContext);
