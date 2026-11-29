import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getJSON, setJSON } from '../services/StorageService';
import { cancelTimerEnd, scheduleTimerEnd } from '../services/AlarmManager';
import { playSound, stopSound } from '../services/AudioService';
import { useNow } from '../hooks/useNow';
import { useHaptics } from '../hooks/useHaptics';
import { useTheme } from './ThemeContext';

type Status = 'idle' | 'running' | 'paused' | 'finished';
interface State { status: Status; totalMs: number; endAt: number | null; remainingMs: number; label: string }
const initial: State = { status: 'idle', totalMs: 20 * 60000, endAt: null, remainingMs: 20 * 60000, label: 'Focus Session' };

interface Ctx extends State {
  remaining: number; progress: number;
  start: (ms: number, label?: string) => void; pause: () => void; resume: () => void;
  reset: () => void; addMinute: () => void; dismissFinished: () => void;
  setIdleDuration: (ms: number) => void;
}
const TimerContext = createContext<Ctx>(null as unknown as Ctx);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);
  const { settings } = useTheme();
  const haptics = useHaptics();
  const now = useNow(100, s.status === 'running');
  const remaining = s.status === 'running' ? Math.max(0, (s.endAt ?? 0) - now) : s.status === 'finished' ? 0 : s.remainingMs;
  const finishing = useRef(false);

  useEffect(() => {
    getJSON<State>('timer', initial).then((v) => {
      setS(v.status === 'running' && (v.endAt ?? 0) <= Date.now() ? { ...v, status: 'finished', remainingMs: 0 } : v);
      setLoaded(true);
    });
  }, []);
  useEffect(() => { if (loaded) setJSON('timer', s); }, [s, loaded]);

  useEffect(() => {
    if (s.status === 'running' && remaining <= 0 && !finishing.current) {
      finishing.current = true;
      setS((p) => ({ ...p, status: 'finished', remainingMs: 0 }));
      playSound('chime', { loop: true, rampSeconds: 5, volume: 1 });
      haptics.startRing(settings.haptic);
    }
  }, [remaining, s.status]);

  const start = useCallback((ms: number, label = 'Focus Session') => {
    finishing.current = false;
    setS({ status: 'running', totalMs: ms, endAt: Date.now() + ms, remainingMs: ms, label });
    scheduleTimerEnd(ms / 1000, label);
  }, []);
  const pause = useCallback(() => {
    setS((p) => (p.status === 'running' ? { ...p, status: 'paused', remainingMs: Math.max(0, (p.endAt ?? 0) - Date.now()), endAt: null } : p));
    cancelTimerEnd();
  }, []);
  const resume = useCallback(() => {
    setS((p) => {
      if (p.status !== 'paused') return p;
      scheduleTimerEnd(p.remainingMs / 1000, p.label);
      return { ...p, status: 'running', endAt: Date.now() + p.remainingMs };
    });
  }, []);
  const reset = useCallback(() => { finishing.current = false; cancelTimerEnd(); setS((p) => ({ ...p, status: 'idle', endAt: null, remainingMs: p.totalMs })); }, []);
  const addMinute = useCallback(() => {
    setS((p) => {
      if (p.status === 'running') { const endAt = (p.endAt ?? Date.now()) + 60000; scheduleTimerEnd((endAt - Date.now()) / 1000, p.label); return { ...p, endAt, totalMs: p.totalMs + 60000 }; }
      if (p.status === 'paused') return { ...p, remainingMs: p.remainingMs + 60000, totalMs: p.totalMs + 60000 };
      return p;
    });
  }, []);
  const dismissFinished = useCallback(() => { stopSound(); haptics.stop(); finishing.current = false; setS((p) => ({ ...p, status: 'idle', endAt: null, remainingMs: p.totalMs })); }, []);
  const setIdleDuration = useCallback((ms: number) => setS((p) => (p.status === 'idle' ? { ...p, totalMs: ms, remainingMs: ms } : p)), []);

  const progress = s.totalMs ? Math.min(1, Math.max(0, remaining / s.totalMs)) : 0;
  const value = useMemo(() => ({ ...s, remaining, progress, start, pause, resume, reset, addMinute, dismissFinished, setIdleDuration }),
    [s, remaining, progress, start, pause, resume, reset, addMinute, dismissFinished, setIdleDuration]);
  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}
export const useTimer = () => useContext(TimerContext);
