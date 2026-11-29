import { Alarm, SoundId } from '../types/alarm';

export const SOUND_LIST: { id: SoundId; name: string; desc: string; icon: string }[] = [
  { id: 'chime', name: 'Aurora Chime', desc: 'Ethereal ambient wave', icon: 'sparkles-outline' },
  { id: 'harp', name: 'Gentle Harp', desc: 'Soft plucked strings', icon: 'musical-notes-outline' },
  { id: 'marimba', name: 'Marimba Morning', desc: 'Playful wooden melody', icon: 'happy-outline' },
  { id: 'waves', name: 'Solar Waves', desc: 'Swelling harmonic pad', icon: 'sunny-outline' },
  { id: 'ocean', name: 'Ocean Drift', desc: 'Calm rolling surf', icon: 'water-outline' },
  { id: 'bell', name: 'Temple Bell', desc: 'Deep resonant bell', icon: 'notifications-outline' },
  { id: 'sonar', name: 'Sonar Ping', desc: 'Pulse with echo', icon: 'radio-outline' },
  { id: 'pulse', name: 'Bioluminescent Pulse', desc: 'Rhythmic two-tone beeps', icon: 'pulse-outline' },
  { id: 'birds', name: 'Dawn Chorus', desc: 'Morning bird chirps', icon: 'leaf-outline' },
  { id: 'rise', name: 'Sunrise Rise', desc: 'Rising shimmering sweep', icon: 'trending-up-outline' },
  { id: 'digital', name: 'Classic Digital', desc: 'Old-school beep beep', icon: 'alarm-outline' },
];
export const soundName = (id: SoundId) => SOUND_LIST.find((s) => s.id === id)?.name ?? 'Aurora Chime';
export const alarmSoundName = (a: Pick<Alarm, 'sound' | 'customSound'>) =>
  a.sound === 'custom' ? a.customSound?.name ?? 'My song' : soundName(a.sound);
