import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import ScreenContainer from '../components/common/ScreenContainer';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import CircularDial from '../components/common/CircularDial';
import Txt from '../components/common/Txt';
import { ChallengePanel } from '../components/alarms/Challenges';
import { useAlarms } from '../context/AlarmContext';
import { useTheme } from '../context/ThemeContext';
import { useAlarmPlayer } from '../hooks/useAlarmPlayer';
import { RootStackParamList } from '../navigation/types';
import { challengeName } from '../types/alarm';
import { alarmSoundName } from '../constants/sounds';
import { formatHM, pad } from '../utils/timeFormatter';

const AUTO_SILENCE = 10 * 60; // seconds
const HOLD_MS = 3000;

export default function AlarmRingScreen() {
  useKeepAwake();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'AlarmRing'>>();
  const { alarms, setRinging, snoozeAlarm, completeAlarm, snoozeCount } = useAlarms();
  const { colors, settings } = useTheme();
  const alarm = params.previewAlarm ?? alarms.find((a) => a.id === params.alarmId);
  const preview = !!params.preview;
  const started = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const finished = useRef(false);
  const holdAnim = useRef(new Animated.Value(0)).current;

  useAlarmPlayer(alarm, true);
  useEffect(() => { if (!preview) setRinging(params.alarmId); return () => { if (!preview) setRinging(null); }; }, []);
  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - started.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const exit = () => {
    if (preview) nav.goBack();
    else nav.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };
  const finish = (outcome: 'dismissed' | 'missed' | 'stopped', detail?: string) => {
    if (finished.current || !alarm) return;
    finished.current = true;
    if (!preview) completeAlarm(alarm, outcome, { ringSeconds: Math.floor((Date.now() - started.current) / 1000), detail });
    exit();
  };
  useEffect(() => { if (elapsed >= AUTO_SILENCE) finish('missed', 'Auto-silenced after 10 min'); }, [elapsed]);

  if (!alarm) {
    return <ScreenContainer scroll={false}><Txt c={colors.textMuted}>Alarm not found.</Txt><Pressable onPress={exit}><Txt c={colors.secondary}>Go back</Txt></Pressable></ScreenContainer>;
  }

  const left = Math.max(0, AUTO_SILENCE - elapsed);
  const used = preview ? 0 : snoozeCount(alarm.id);
  const canSnooze = preview || used < alarm.maxSnoozes;
  const { time, suffix } = formatHM(alarm.hour, alarm.minute, settings.use24h);
  const [hh, mm] = time.split(':');

  const snooze = () => {
    if (preview) return exit();
    if (finished.current) return;
    if (snoozeAlarm(alarm, Math.floor((Date.now() - started.current) / 1000))) { finished.current = true; exit(); }
  };
  const startHold = () => Animated.timing(holdAnim, { toValue: 1, duration: HOLD_MS, useNativeDriver: false }).start();
  const cancelHold = () => { holdAnim.stopAnimation(); holdAnim.setValue(0); };

  return (
    <ScreenContainer contentStyle={{ gap: 14 }}
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 }}>
          <GlassPill dot label={preview ? 'TEST MODE' : 'ALARM RINGING'} color={colors.secondary} />
          <GlassPill icon="volume-high" label={`${Math.round(alarm.volume * 100)}%`} color={colors.secondary} />
        </View>
      }>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <CircularDial size={190} progress={1 - elapsed / AUTO_SILENCE} id="ringDial" dashed pulse>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Txt w="light" s={48}>{hh}</Txt><Txt w="light" s={48} c={colors.secondary}>:</Txt><Txt w="light" s={48}>{mm}</Txt>
          </View>
          <Txt w="bold" s={11} c={colors.secondary} style={{ letterSpacing: 2 }}>{suffix || '24H'} • {alarm.label ? 'WAKE UP' : 'ALARM'}</Txt>
        </CircularDial>
        <GlassPill icon={alarm.icon} label={alarm.label || 'Time to wake up!'} color={colors.accent} size={13} />
        <GlassPill dot label={`Wake mission active: ${challengeName(alarm.challenge)}`} color={colors.secondary} size={10} />
        <Txt s={11} c={colors.textMuted}>{alarmSoundName(alarm)} • {alarm.rampSeconds ? `Ramp ${alarm.rampSeconds}s` : 'Full volume'} • {challengeName(alarm.challenge)}</Txt>
      </View>

      <GlassCard padding={16}><ChallengePanel type={alarm.challenge} onSolved={() => finish('dismissed', `Solved ${challengeName(alarm.challenge)}`)} /></GlassCard>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pressable disabled={!canSnooze} onPress={snooze} style={{ flex: 1, opacity: canSnooze ? 1 : 0.4 }}>
          <GlassCard padding={14} radius={18} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <View>
              <Txt w="semibold" s={12}>Snooze</Txt>
              <Txt s={10} c={colors.textMuted}>{canSnooze ? `+${alarm.snoozeMinutes} min (${alarm.maxSnoozes - used} left)` : 'No snoozes left'}</Txt>
            </View>
          </GlassCard>
        </Pressable>
        <Pressable onPressIn={startHold} onPressOut={cancelHold} delayLongPress={HOLD_MS} onLongPress={() => finish('stopped', 'Emergency stop (held 3s)')}
          style={{ flex: 1, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: colors.accent + '55', backgroundColor: colors.accent + '1f', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.accent + '55', width: holdAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14 }}>
            <Ionicons name="power" size={16} color={colors.accent} />
            <View><Txt w="semibold" s={12} c={colors.accent}>Stop</Txt><Txt s={10} c={colors.accent + 'bb'}>Hold 3s</Txt></View>
          </View>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
        <Ionicons name="shield-checkmark-outline" size={13} color={colors.textDim} />
        <Txt s={10} c={colors.textDim}>Safety auto-silence in <Txt mono w="bold" s={10} c={colors.secondary}>{Math.floor(left / 60)}:{pad(left % 60)}</Txt></Txt>
      </View>
    </ScreenContainer>
  );
}
