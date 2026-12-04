import * as Notifications from 'expo-notifications';
import { AppState, Platform } from 'react-native';
import { SOUND_LIST } from '../constants/sounds';

export const TRIGGER = Notifications.SchedulableTriggerInputTypes;

// While the app is open we ring in-app (full screen + our own audio), so the system banner/sound stays quiet.
Notifications.setNotificationHandler({
  handleNotification: async () => {
    const background = AppState.currentState !== 'active';
    return { shouldShowBanner: background, shouldShowList: true, shouldPlaySound: background, shouldSetBadge: false };
  },
});

export async function getPermission() {
  try { return (await Notifications.getPermissionsAsync()).granted; } catch { return false; }
}
export async function ensurePermission() {
  try {
    if (await getPermission()) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch { return false; }
}

// One Android channel per alarm sound. Channels use the ALARM audio stream, so alarms are audible even in silent mode,
// bypass Do-Not-Disturb and play the bundled 20-second sound.
export const alarmChannelId = (sound: string) => `aurora-alarm-${sound === 'custom' ? 'chime' : sound}`;
const REMINDERS = 'aurora-reminders';
let channelsOk = false;
let setupPromise: Promise<boolean> | null = null;

// pass an alarm sound id for alarms/timers, nothing for gentle reminders
export const channelProp = (sound?: string) => (channelsOk ? { channelId: sound ? alarmChannelId(sound) : REMINDERS } : {});

async function doSetup() {
  if (Platform.OS === 'android') {
    try {
      try { await Notifications.deleteNotificationChannelAsync('aurora-alarms'); } catch {}
      for (const s of SOUND_LIST) {
        await Notifications.setNotificationChannelAsync(alarmChannelId(s.id), {
          name: `Alarm • ${s.name}`,
          importance: Notifications.AndroidImportance.MAX,
          sound: `aurora_${s.id}.wav`,
          vibrationPattern: [0, 700, 300, 700, 300, 700],
          enableVibrate: true,
          bypassDnd: true,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          audioAttributes: {
            usage: Notifications.AndroidAudioUsage.ALARM,
            contentType: Notifications.AndroidAudioContentType.SONIFICATION,
          },
        });
      }
      await Notifications.setNotificationChannelAsync(REMINDERS, {
        name: 'Reminders', importance: Notifications.AndroidImportance.HIGH, lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
      channelsOk = true;
    } catch (e) {
      channelsOk = false; // e.g. Expo Go: fall back to the default channel
      console.warn('channel setup failed', e);
    }
  }
  return ensurePermission();
}
export function setupNotifications() {
  if (!setupPromise) setupPromise = doSetup();
  return setupPromise;
}

export async function schedule(id: string, title: string, body: string, trigger: Notifications.NotificationTriggerInput, data: Record<string, unknown> = {}, alarmLike = false) {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, sound: true, data, priority: Notifications.AndroidNotificationPriority.MAX, sticky: alarmLike, autoDismiss: !alarmLike },
      trigger,
    });
  } catch (e) { console.warn('schedule failed', id, e); }
}
export async function cancel(id: string) {
  try { await Notifications.cancelScheduledNotificationAsync(id); } catch {}
}
// Removes shown notifications (also silences a notification sound that is still playing).
export async function dismissAll() {
  try { await Notifications.dismissAllNotificationsAsync(); } catch {}
}
