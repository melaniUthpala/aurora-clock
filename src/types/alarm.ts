export type Challenge = 'math' | 'shake' | 'orb' | 'slide';
export type SoundId = 'chime' | 'pulse' | 'waves' | 'bell' | 'digital' | 'harp' | 'marimba' | 'sonar' | 'ocean' | 'birds' | 'rise' | 'custom';

export interface Alarm {
  id: string;
  hour: number;   // 0-23
  minute: number; // 0-59
  days: number[]; // 0=Sun … 6=Sat; empty = once
  label: string;
  icon: string;   // Ionicons name
  sound: SoundId;
  customSound?: { uri: string; name: string }; // a song picked from the phone (sound === 'custom')
  volume: number;       // 0.3 - 1
  rampSeconds: number;  // 0 = no ramp
  vibrate: boolean;
  challenge: Challenge;
  snoozeMinutes: number;
  maxSnoozes: number;
  enabled: boolean;
}

export const CHALLENGES: { id: Challenge; name: string; desc: string; icon: string }[] = [
  { id: 'math', name: 'Math Matrix', desc: 'Solve 3 equations', icon: 'calculator-outline' },
  { id: 'shake', name: 'Kinetic Shake', desc: 'Vigorous 20 shakes', icon: 'phone-portrait-outline' },
  { id: 'slide', name: 'Glide to Wake', desc: 'Slide across the track', icon: 'arrow-forward-circle-outline' },
  { id: 'orb', name: 'Orb Tap', desc: 'Catch the orb 8 times', icon: 'finger-print-outline' },
];
export const challengeName = (c: Challenge) => CHALLENGES.find((x) => x.id === c)?.name ?? c;
export const ALARM_ICONS = ['briefcase-outline', 'barbell-outline', 'bed-outline', 'sunny-outline', 'moon-outline', 'airplane-outline', 'school-outline', 'cafe-outline'];
