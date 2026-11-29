import { useEffect } from 'react';
import { Alarm } from '../types/alarm';
import { playAlarmSound, stopSound } from '../services/AudioService';
import { useHaptics } from './useHaptics';
import { useTheme } from '../context/ThemeContext';

// Plays the alarm sound (with volume crescendo) + vibration for as long as the component is mounted.
export function useAlarmPlayer(alarm: Alarm | undefined, enabled = true) {
  const haptics = useHaptics();
  const { settings } = useTheme();
  useEffect(() => {
    if (!alarm || !enabled) return;
    playAlarmSound(alarm);
    if (alarm.vibrate) haptics.startRing(settings.haptic);
    return () => { stopSound(); haptics.stop(); };
  }, [alarm?.id, enabled]);
}
