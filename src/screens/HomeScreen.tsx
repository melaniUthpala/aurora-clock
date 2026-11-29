import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ScreenContainer from '../components/common/ScreenContainer';
import BrandHeader from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import CircularDial from '../components/common/CircularDial';
import Txt from '../components/common/Txt';
import Avatar from '../components/common/Avatar';
import AlarmCard from '../components/alarms/AlarmCard';
import { newAlarmTemplate, useAlarms } from '../context/AlarmContext';
import FadeIn from '../components/common/FadeIn';
import Press3D from '../components/common/Press3D';
import { neutral } from '../utils/color';
import { useTheme } from '../context/ThemeContext';
import { useNow } from '../hooks/useNow';
import { useStyles } from '../hooks/useStyles';
import { RootStackParamList } from '../navigation/types';
import { formatCountdown, formatDateLong, formatHM, formatHMString, nextOccurrence } from '../utils/timeFormatter';
import { computeStats, computeStreak } from '../utils/stats';
import { utcLabel } from '../utils/timezone';
import { Palette } from '../constants/theme';

const phase = (h: number) => (h < 5 ? 'Night' : h < 8 ? 'Dawn' : h < 12 ? 'Morning' : h < 17 ? 'Day' : h < 20 ? 'Dusk' : 'Night');
const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');

export default function HomeScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, settings } = useTheme();
  const { alarms, history, toggleAlarm, deleteAlarm, addAlarm } = useAlarms();
  const styles = useStyles(makeStyles);
  const now = new Date(useNow(1000));

  const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const { time, suffix } = formatHM(now.getHours(), now.getMinutes(), settings.use24h);
  const [hh, mm] = time.split(':');

  const upcoming = alarms.filter((a) => a.enabled).map((a) => ({ a, at: nextOccurrence(a, now) })).filter((x) => x.at)
    .sort((x, y) => x.at!.getTime() - y.at!.getTime())[0];
  const stats = computeStats(history);
  const streak = computeStreak(history);
  const active = alarms.filter((a) => a.enabled).length;
  const bedMin = (settings.wakeHour * 60 + settings.wakeMinute - settings.cycles * 90 - 15 + 1440 * 2) % 1440;

  const ringTest = () => {
    const a = alarms.find((x) => x.enabled) ?? alarms[0] ?? { ...newAlarmTemplate(), id: 'test' };
    nav.navigate('AlarmRing', { alarmId: a.id, preview: true, previewAlarm: a });
  };
  const nb = neutral(colors.surfaceHigh, colors.mode);
  const accents = [colors.secondary, colors.primary, colors.accent];

  const openMenu = (id: string) => {
    const a = alarms.find((x) => x.id === id)!;
    Alert.alert(a.label, undefined, [
      { text: 'Edit', onPress: () => nav.navigate('AddEditAlarm', { alarmId: id }) },
      { text: 'Duplicate', onPress: () => { const { id: _i, ...rest } = a; addAlarm({ ...rest, label: `${a.label} (copy)` }); } },
      { text: 'Delete', style: 'destructive', onPress: () => deleteAlarm(id) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <ScreenContainer tabBar header={<BrandHeader icon="alarm" dot={history.length > 0} onBell={() => nav.navigate('AlarmHistory')} extra={<GlassPill icon="notifications" label="Ring Test" color={colors.accent} size={10} onPress={ringTest} />} />}>
      <GlassCard strong padding={10} radius={18}>
        <View style={styles.row}>
          <View style={styles.rowL}>
            <Avatar size={36} ring={false} />
            <View style={{ flex: 1 }}>
              <Txt w="semibold" s={12}>{greeting(now.getHours())}, {settings.name}</Txt>
              <Txt s={10} c={colors.textMuted}>{phase(now.getHours())} phase • {history.length ? `Wake rate ${stats.wakeRate}%` : 'Ready for tomorrow'}</Txt>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Press3D onPress={() => nav.navigate('BedtimeRoutine')} face={nb.face} edge={nb.edge} radius={12} depth={3} faceStyle={styles.mini}><Ionicons name="moon" size={14} color={colors.primary} /></Press3D>
            <Press3D onPress={() => nav.navigate('MainTabs', { screen: 'SettingsTab' })} face={nb.face} edge={nb.edge} radius={12} depth={3} faceStyle={styles.mini}><Ionicons name="settings-outline" size={14} color={colors.textMuted} /></Press3D>
          </View>
        </View>
      </GlassCard>

      <GlassCard padding={24} radius={28} style={{ alignItems: 'center' }}>
        <CircularDial size={230} progress={secs / 86400} id="homeDial" pulse marker={(secs % 60) / 60}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Txt w="light" s={44}>{hh}</Txt><Txt w="light" s={44} c={colors.primary}>:</Txt><Txt w="light" s={44}>{mm}</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            {suffix ? <GlassPill label={suffix} color={colors.secondary} size={10} /> : null}
            <GlassPill label={settings.use24h ? '24H' : '12H'} size={10} />
          </View>
        </CircularDial>
        <View style={[styles.rowL, { marginTop: 16 }]}>
          <Ionicons name="calendar-outline" size={14} color={colors.primary} />
          <Txt w="medium" s={12} c={colors.textMuted}>{formatDateLong(now)}</Txt>
          <Txt s={12} c={colors.textDim}>•</Txt>
          <Txt mono s={11} c={colors.secondary}>{utcLabel(now, Intl.DateTimeFormat().resolvedOptions().timeZone)}</Txt>
        </View>
        <View style={styles.next}>
          <View style={styles.rowL}>
            <Ionicons name="time-outline" size={15} color={colors.secondary} />
            <Txt s={12} c={colors.textMuted}>
              {upcoming ? <>Next alarm in <Txt w="bold" s={12}>{formatCountdown(upcoming.at!.getTime() - now.getTime())}</Txt></> : 'No alarms scheduled'}
            </Txt>
          </View>
          {upcoming ? <Txt mono w="bold" s={11} style={styles.chip}>{formatHMString(upcoming.a.hour, upcoming.a.minute, settings.use24h)}</Txt> : null}
        </View>
      </GlassCard>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <GlassCard style={{ flex: 1 }} padding={14} radius={18} onPress={() => nav.navigate('BedtimeRoutine')}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: colors.primary + '33' }]}><Ionicons name="moon" size={14} color={colors.primary} /></View>
            <Txt w="semibold" s={10} c={colors.secondary}>{(settings.cycles * 1.5).toFixed(1)}h GOAL</Txt>
          </View>
          <Txt w="semibold" s={12} style={{ marginTop: 12 }}>Bedtime Routine</Txt>
          <Txt s={10} c={colors.textMuted}>Target: {formatHMString(Math.floor(bedMin / 60), bedMin % 60, settings.use24h)}</Txt>
        </GlassCard>
        <GlassCard style={{ flex: 1 }} padding={14} radius={18} onPress={() => nav.navigate('AlarmHistory')}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: colors.secondary + '33' }]}><Ionicons name="shield-checkmark-outline" size={14} color={colors.secondary} /></View>
            <Txt w="semibold" s={10} c={colors.accent}>STREAK {streak}d</Txt>
          </View>
          <Txt w="semibold" s={12} style={{ marginTop: 12 }}>Alarm History</Txt>
          <Txt s={10} c={colors.textMuted}>{history.length ? `${history.length} events logged` : 'No events yet'}</Txt>
        </GlassCard>
      </View>

      <View>
        <View style={[styles.row, { marginBottom: 12 }]}>
          <View style={{ flex: 1, marginRight: 14 }}>
            <Txt w="bold" s={16}>Your Alarms</Txt>
            <Txt s={11} c={active ? colors.secondary : colors.textDim}>{active} active</Txt>
          </View>
          <Press3D onPress={() => nav.navigate('AddEditAlarm')} gradient={[colors.primary, '#4f46e5']} edge="#2e2a8a" radius={12} depth={4}>
            <View style={styles.addBtn}><Ionicons name="add" size={16} color="#fff" /><Txt w="semibold" s={12} c="#fff">Add Alarm</Txt></View>
          </Press3D>
        </View>
        <View style={{ gap: 10 }}>
          {alarms.length === 0 ? (
            <GlassCard style={{ alignItems: 'center', gap: 6 }} padding={28}>
              <Ionicons name="alarm-outline" size={34} color={colors.textDim} />
              <Txt w="semibold" s={13}>No alarms yet</Txt>
              <Txt s={11} c={colors.textMuted}>Tap “Add Alarm” to create your first one.</Txt>
            </GlassCard>
          ) : alarms.slice().sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute)).map((a, i) => (
            <FadeIn key={a.id} delay={i * 80}>
              <AlarmCard alarm={a} accent={accents[i % 3]} onToggle={() => toggleAlarm(a.id)}
                onPress={() => nav.navigate('AddEditAlarm', { alarmId: a.id })} onLongPress={() => openMenu(a.id)} />
            </FadeIn>
          ))}
        </View>
        {alarms.length > 0 ? <Txt s={10} c={colors.textDim} style={{ textAlign: 'center', marginTop: 10 }}>Tip: long-press an alarm for more options</Txt> : null}
      </View>
    </ScreenContainer>
  );
}

const makeStyles = (c: Palette) => ({
  row: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
  rowL: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, flexShrink: 1 },
  mini: { width: 30, height: 30, alignItems: 'center' as const, justifyContent: 'center' as const },
  icon: { width: 28, height: 28, borderRadius: 10, alignItems: 'center' as const, justifyContent: 'center' as const },
  next: { alignSelf: 'stretch' as const, marginTop: 14, flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const,
    backgroundColor: c.surfaceHigh, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: c.border },
  chip: { color: c.text, backgroundColor: c.glassStrong, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' as const },
  addBtn: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
});
