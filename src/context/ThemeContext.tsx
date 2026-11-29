import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Palette, dawnPalette, nightPalette } from '../constants/theme';
import { SoundId } from '../types/alarm';
import { getJSON, setJSON } from '../services/StorageService';

export interface Settings {
  name: string;
  theme: 'night' | 'dawn';
  use24h: boolean;
  glassBlur: boolean;
  particles: boolean;
  defaultSound: SoundId;
  rampSeconds: number;
  haptic: 'strong' | 'heartbeat';
  autoClearLogs: boolean;
  homeCity: string;
  cities: string[];
  wakeHour: number;
  wakeMinute: number;
  cycles: number;
  bedtimeReminder: boolean;
  windDown: boolean;
}

export const defaultSettings: Settings = {
  name: 'Kasun', theme: 'night', use24h: false, glassBlur: true, particles: true,
  defaultSound: 'chime', rampSeconds: 60, haptic: 'heartbeat', autoClearLogs: true,
  homeCity: 'Colombo', cities: ['Tokyo', 'London', 'New York', 'Sydney', 'Paris'],
  wakeHour: 6, wakeMinute: 30, cycles: 5, bedtimeReminder: false, windDown: false,
};

interface Ctx { settings: Settings; update: (patch: Partial<Settings>) => void; colors: Palette; ready: boolean; avatar: string | null; setAvatar: (uri: string | null) => void }
const ThemeContext = createContext<Ctx>({ settings: defaultSettings, update: () => {}, colors: nightPalette, ready: false, avatar: null, setAvatar: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [ready, setReady] = useState(false);
  const [avatar, setAvatarState] = useState<string | null>(null);

  useEffect(() => {
    getJSON<Partial<Settings>>('settings', {}).then((s) => { setSettings({ ...defaultSettings, ...s }); setReady(true); });
  }, []);
  useEffect(() => { if (ready) setJSON('settings', settings); }, [settings, ready]);
  useEffect(() => { getJSON<string | null>('avatar', null).then(setAvatarState); }, []);
  const setAvatar = useCallback((uri: string | null) => { setAvatarState(uri); setJSON('avatar', uri); }, []);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const colors = settings.theme === 'dawn' ? dawnPalette : nightPalette;
  const value = useMemo(() => ({ settings, update, colors, ready, avatar, setAvatar }), [settings, update, colors, ready, avatar, setAvatar]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
