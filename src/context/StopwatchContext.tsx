import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getJSON, setJSON } from '../services/StorageService';
import { useNow } from '../hooks/useNow';

export interface Lap { n: number; lapMs: number; splitMs: number }
interface State { running: boolean; startedAt: number | null; accumulated: number; laps: Lap[] }
const initial: State = { running: false, startedAt: null, accumulated: 0, laps: [] };

interface Ctx extends State {
  elapsed: number; currentLap: number;
  toggle: () => void; lap: () => void; reset: () => void;
}
const StopwatchContext = createContext<Ctx>(null as unknown as Ctx);

export function StopwatchProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);
  const now = useNow(40, s.running);
  const elapsed = s.accumulated + (s.running && s.startedAt ? now - s.startedAt : 0);
  const lastSplit = s.laps.length ? s.laps[0].splitMs : 0;

  useEffect(() => { getJSON<State>('stopwatch', initial).then((v) => { setS(v); setLoaded(true); }); }, []);
  useEffect(() => { if (loaded) setJSON('stopwatch', s); }, [s, loaded]);

  const toggle = useCallback(() => setS((p) => p.running
    ? { ...p, running: false, accumulated: p.accumulated + (Date.now() - (p.startedAt ?? Date.now())), startedAt: null }
    : { ...p, running: true, startedAt: Date.now() }), []);
  const lap = useCallback(() => setS((p) => {
    if (!p.running) return p;
    const split = p.accumulated + (Date.now() - (p.startedAt ?? Date.now()));
    const prev = p.laps.length ? p.laps[0].splitMs : 0;
    return { ...p, laps: [{ n: p.laps.length + 1, lapMs: split - prev, splitMs: split }, ...p.laps] };
  }), []);
  const reset = useCallback(() => setS(initial), []);

  const value = useMemo(() => ({ ...s, elapsed, currentLap: elapsed - lastSplit, toggle, lap, reset }), [s, elapsed, lastSplit, toggle, lap, reset]);
  return <StopwatchContext.Provider value={value}>{children}</StopwatchContext.Provider>;
}
export const useStopwatch = () => useContext(StopwatchContext);
