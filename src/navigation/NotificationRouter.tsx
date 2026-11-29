import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useAlarms } from '../context/AlarmContext';
import { navigationRef } from './navigationRef';

// Opens the ringing screen when the user taps an alarm notification (also on cold start).
export default function NotificationRouter() {
  const response = Notifications.useLastNotificationResponse();
  const { ready, fireAlarm } = useAlarms();
  const handled = useRef('');

  useEffect(() => {
    if (!response || !ready) return;
    const n = response.notification;
    const key = `${n.request.identifier}-${n.date}`;
    if (handled.current === key) return;
    handled.current = key;
    const ts = n.date < 1e12 ? n.date * 1000 : n.date;
    if (Date.now() - ts > 15 * 60000) return; // ignore stale taps
    const data = n.request.content.data as { alarmId?: string; kind?: string };
    if (data?.alarmId) fireAlarm(data.alarmId);
    else if (data?.kind === 'timer' && navigationRef.isReady()) navigationRef.navigate('MainTabs', { screen: 'TimerTab' });
  }, [response, ready]);
  return null;
}
