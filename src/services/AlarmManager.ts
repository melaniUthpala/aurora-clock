import { Alarm } from '../types/alarm';
import { TRIGGER, cancel, channelProp, schedule, setupNotifications } from './NotificationService';
import { nextOccurrence, pad } from '../utils/timeFormatter';

const ids = (alarmId: string) => [`alarm-${alarmId}-once`, ...[0, 1, 2, 3, 4, 5, 6].map((d) => `alarm-${alarmId}-${d}`)];

export async function cancelAlarm(alarmId: string) {
  await Promise.all(ids(alarmId).map(cancel));
  await cancel(`snooze-${alarmId}`);
}

export async function syncAlarm(a: Alarm) {
  await setupNotifications();
  await Promise.all(ids(a.id).map(cancel));
  if (!a.enabled) return;
  const title = a.label || 'Alarm';
  const body = `${pad(a.hour)}:${pad(a.minute)} • Tap to wake up`;
  const data = { alarmId: a.id, kind: 'alarm' };
  if (a.days.length === 0) {
    const date = nextOccurrence(a);
    if (date) await schedule(`alarm-${a.id}-once`, title, body, { type: TRIGGER.DATE, date, ...channelProp(a.sound) }, data, true);
  } else {
    for (const day of a.days) {
      await schedule(`alarm-${a.id}-${day}`, title, body,
        { type: TRIGGER.WEEKLY, weekday: day + 1, hour: a.hour, minute: a.minute, ...channelProp(a.sound) }, data, true);
    }
  }
}
export async function syncAlarms(list: Alarm[]) { for (const a of list) await syncAlarm(a); }

export async function scheduleSnooze(a: Alarm, minutes: number) {
  await setupNotifications();
  await schedule(`snooze-${a.id}`, a.label || 'Alarm', `Snoozed alarm • ${a.snoozeMinutes} min are up`,
    { type: TRIGGER.TIME_INTERVAL, seconds: Math.max(1, minutes * 60), ...channelProp(a.sound) }, { alarmId: a.id, kind: 'alarm' }, true);
}
export const cancelSnooze = (alarmId: string) => cancel(`snooze-${alarmId}`);

export async function scheduleTimerEnd(seconds: number, label: string) {
  await setupNotifications();
  await schedule('timer-end', 'Timer finished', label, { type: TRIGGER.TIME_INTERVAL, seconds: Math.max(1, Math.ceil(seconds)), ...channelProp('chime') }, { kind: 'timer' }, true);
}
export const cancelTimerEnd = () => cancel('timer-end');

export async function scheduleBedtimeReminders(bedHour: number, bedMinute: number, reminder: boolean, windDown: boolean) {
  await setupNotifications();
  await cancel('bedtime-reminder'); await cancel('bedtime-winddown');
  const at = (offset: number) => { const t = (bedHour * 60 + bedMinute - offset + 1440) % 1440; return { hour: Math.floor(t / 60), minute: t % 60 }; };
  if (reminder) await schedule('bedtime-reminder', 'Bedtime soon 🌙', 'Your recommended bedtime is in 30 minutes.', { type: TRIGGER.DAILY, ...at(30), ...channelProp() }, { kind: 'bedtime' });
  if (windDown) await schedule('bedtime-winddown', 'Wind-down time', 'Dim your screen and mute notifications to fall asleep easier.', { type: TRIGGER.DAILY, ...at(60), ...channelProp() }, { kind: 'bedtime' });
}

export async function scheduleTest(seconds: number) {
  await setupNotifications();
  await schedule('aurora-test', 'Aurora test alarm ⏰', 'If you can see this on your lock screen, notifications work.', { type: TRIGGER.TIME_INTERVAL, seconds, ...channelProp() }, { kind: 'test' });
}
