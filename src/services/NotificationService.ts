import * as Notifications from 'expo-notifications';
import { AppState, Platform } from 'react-native';

export const CHANNEL = 'aurora-alarms';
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
let channelOk = false;
let setupPromise: Promise<boolean> | null = null;
export const channelProp = () => (channelOk ? { channelId: CHANNEL } : {});

async function doSetup() {
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Aurora Alarms',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 600, 300, 600, 300, 600],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
      channelOk = true;
    } catch {
      try { await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Aurora Alarms', importance: Notifications.AndroidImportance.MAX }); channelOk = true; }
      catch { channelOk = false; /* Expo Go on some phones: fall back to the default channel */ }
    }
  }
  return ensurePermission();
}
export function setupNotifications() {
  if (!setupPromise) setupPromise = doSetup();
  return setupPromise;
}

export async function schedule(id: string, title: string, body: string, trigger: Notifications.NotificationTriggerInput, data: Record<string, unknown> = {}) {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, sound: true, data, priority: Notifications.AndroidNotificationPriority.MAX },
      trigger,
    });
  } catch (e) { console.warn('schedule failed', id, e); }
}
export async function cancel(id: string) {
  try { await Notifications.cancelScheduledNotificationAsync(id); } catch {}
}
