import { useMemo } from 'react';
import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

let loop: ReturnType<typeof setInterval> | null = null;
const PATTERNS = {
  strong: [0, 700, 250, 700, 250, 700],
  heartbeat: [0, 120, 120, 120, 700], // lub-dub … pause
};

export function useHaptics() {
  return useMemo(() => ({
    tap: () => { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} },
    success: () => { try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {} },
    error: () => { try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {} },
    startRing: (mode: 'strong' | 'heartbeat') => {
      stopLoop();
      if (Platform.OS === 'android') Vibration.vibrate(PATTERNS[mode], true);
      else {
        const beat = () => { try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {} };
        beat();
        loop = setInterval(beat, mode === 'strong' ? 900 : 1300);
      }
    },
    stop: stopLoop,
  }), []);
}
function stopLoop() {
  if (loop) clearInterval(loop);
  loop = null;
  Vibration.cancel();
}
