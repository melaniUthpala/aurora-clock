import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Alarm, SoundId } from '../types/alarm';

const SOURCES = {
  chime: require('../../assets/sounds/aurora-chime.wav'),
  pulse: require('../../assets/sounds/aurora-pulse.wav'),
  waves: require('../../assets/sounds/aurora-waves.wav'),
  bell: require('../../assets/sounds/aurora-bell.wav'),
  digital: require('../../assets/sounds/aurora-digital.wav'),
  harp: require('../../assets/sounds/aurora-harp.wav'),
  marimba: require('../../assets/sounds/aurora-marimba.wav'),
  sonar: require('../../assets/sounds/aurora-sonar.wav'),
  ocean: require('../../assets/sounds/aurora-ocean.wav'),
  birds: require('../../assets/sounds/aurora-birds.wav'),
  rise: require('../../assets/sounds/aurora-rise.wav'),
  sleep: require('../../assets/sounds/aurora-sleep.wav'),
};
export type AnySound = Exclude<SoundId, 'custom'> | 'sleep';

let player: AudioPlayer | null = null;
let rampTimer: ReturnType<typeof setInterval> | null = null;
let previewTimer: ReturnType<typeof setTimeout> | null = null;
let playing: AnySound | null = null;

export async function configureAudio() {
  try { await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }); } catch (e) { console.warn('audio mode', e); }
}

export function stopSound() {
  if (rampTimer) clearInterval(rampTimer);
  if (previewTimer) clearTimeout(previewTimer);
  rampTimer = previewTimer = null;
  try { player?.pause(); player?.remove(); } catch {}
  player = null; playing = null;
}

export function playSound(id: AnySound, opts: { volume?: number; rampSeconds?: number; loop?: boolean; uri?: string } = {}) {
  stopSound();
  const { volume = 1, rampSeconds = 0, loop = true } = opts;
  try {
    player = createAudioPlayer(opts.uri ? { uri: opts.uri } : (SOURCES as any)[id] ?? SOURCES.chime);
    player.loop = loop;
    player.volume = rampSeconds > 0 ? 0.05 : volume;
    player.play();
    playing = id;
    if (rampSeconds > 0) {
      const start = Date.now();
      rampTimer = setInterval(() => {
        const p = Math.min(1, (Date.now() - start) / (rampSeconds * 1000));
        try { if (player) player.volume = 0.05 + (volume - 0.05) * p; } catch {}
        if (p >= 1 && rampTimer) { clearInterval(rampTimer); rampTimer = null; }
      }, 250);
    }
  } catch (e) { console.warn('play failed', e); }
}

export function previewSound(id: SoundId, ms = 3000, uri?: string, volume = 0.8) {
  playSound(id === 'custom' ? 'chime' : id, { loop: false, volume, uri });
  previewTimer = setTimeout(stopSound, ms);
}
// Play an alarm's own sound (built-in or a song picked from the phone).
export function playAlarmSound(a: Alarm, opts: { loop?: boolean; rampSeconds?: number; volume?: number } = {}) {
  const custom = a.sound === 'custom' && a.customSound?.uri;
  playSound(custom ? 'chime' : (a.sound as AnySound), { loop: true, volume: a.volume, rampSeconds: a.rampSeconds, ...opts, uri: custom ? a.customSound!.uri : undefined });
}
export const isPlaying = (id?: AnySound) => (id ? playing === id : playing !== null);
