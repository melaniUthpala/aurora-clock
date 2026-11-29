import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenContainer from '../components/common/ScreenContainer';
import { StackHeader } from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import Button from '../components/common/Button';
import AuroraSwitch from '../components/common/Switch';
import Txt from '../components/common/Txt';
import { useAlarms } from '../context/AlarmContext';
import { useTheme } from '../context/ThemeContext';
import { useNow } from '../hooks/useNow';
import { ensurePermission } from '../services/NotificationService';
import { scheduleBedtimeReminders } from '../services/AlarmManager';
import { isPlaying, playSound, stopSound } from '../services/AudioService';
import { computeStats, computeStreak } from '../utils/stats';
import { formatCountdown, formatHM, formatHMString } from '../utils/timeFormatter';

const LATENCY = 15;
const CYCLES = [{ n: 4, label: '6.0h' }, { n: 5, label: '7.5h' }, { n: 6, label: '9.0h' }];

export default function BedtimeScreen() {
  const nav = useNavigation();
  const { colors, settings, update } = useTheme();
  const { alarms, history, addAlarm, updateAlarm } = useAlarms();
  const now = new Date(useNow(30000));
  const [sleepOn, setSleepOn] = useState(isPlaying('sleep'));
  const [checked, setChecked] = useState<string[]>([]);
  const CHECKS = [['Dim screen brightness', 'sunny-outline'], ['Turn on Do Not Disturb', 'notifications-off-outline'], ['Plug in your charger', 'battery-charging-outline'], ['Put the phone away from the bed', 'phone-portrait-outline']];
  useEffect(() => () => { if (isPlaying('sleep')) stopSound(); }, []);

  const wake = settings.wakeHour * 60 + settings.wakeMinute;
  const bed = (wake - settings.cycles * 90 - LATENCY + 2880) % 1440;
  const bedH = Math.floor(bed / 60), bedM = bed % 60;
  const bedFmt = formatHM(bedH, bedM, settings.use24h);
  const wakeFmt = formatHM(settings.wakeHour, settings.wakeMinute, settings.use24h);
  const untilBed = (() => { const d = new Date(now); d.setHours(bedH, bedM, 0, 0); if (d <= now) d.setDate(d.getDate() + 1); return d.getTime() - now.getTime(); })();
  const stats = computeStats(history);
  const streak = computeStreak(history);

  const shiftWake = (d: number) => { const t = (wake + d + 1440) % 1440; update({ wakeHour: Math.floor(t / 60), wakeMinute: t % 60 }); };
  const reschedule = (reminder = settings.bedtimeReminder, wind = settings.windDown) => scheduleBedtimeReminders(bedH, bedM, reminder, wind);
  const toggleReminder = async (key: 'bedtimeReminder' | 'windDown', v: boolean) => {
    if (v && !(await ensurePermission())) { Alert.alert('Notifications are off', 'Allow notifications for Expo Go in your phone settings to get reminders.'); return; }
    update({ [key]: v } as any);
    scheduleBedtimeReminders(bedH, bedM, key === 'bedtimeReminder' ? v : settings.bedtimeReminder, key === 'windDown' ? v : settings.windDown);
  };
  useEffect(() => { if (settings.bedtimeReminder || settings.windDown) reschedule(); }, [bed]);

  const setRoutine = () => {
    const existing = alarms.find((a) => a.label === 'Sleep Routine');
    if (existing) updateAlarm({ ...existing, hour: settings.wakeHour, minute: settings.wakeMinute, enabled: true });
    else addAlarm({ hour: settings.wakeHour, minute: settings.wakeMinute, days: [0, 1, 2, 3, 4, 5, 6], label: 'Sleep Routine', icon: 'moon-outline', sound: settings.defaultSound,
      volume: 0.8, rampSeconds: settings.rampSeconds, vibrate: true, challenge: 'slide', snoozeMinutes: 5, maxSnoozes: 3, enabled: true });
    reschedule();
    Alert.alert('Sleep routine set', `Go to bed at ${formatHMString(bedH, bedM, settings.use24h)} and your wake alarm rings at ${formatHMString(settings.wakeHour, settings.wakeMinute, settings.use24h)}.`);
  };
  const toggleSound = () => { if (sleepOn) { stopSound(); setSleepOn(false); } else { playSound('sleep', { loop: true, volume: 0.6, rampSeconds: 4 }); setSleepOn(true); } };

  return (
    <ScreenContainer header={<StackHeader title="Bedtime Routine" subtitle="Circadian rhythm & sleep health" onBack={() => nav.goBack()} />}>
      <GlassCard strong padding={10} radius={16}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="moon" size={13} color={colors.secondary} />
            <Txt w="semibold" s={11} c={colors.secondary} style={{ letterSpacing: 1 }}>SLEEP-CYCLE PLANNER</Txt>
          </View>
          <Pressable onPress={() => Alert.alert('Why 90 minutes?', 'A full sleep cycle lasts about 90 minutes. Waking at the end of a cycle, not in the middle of deep sleep, helps you feel less groggy.')}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
      </GlassCard>

      <GlassCard padding={20} radius={26} style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <View>
            <Txt s={11} c={colors.textMuted} style={{ letterSpacing: 1 }}>TARGET WAKE-UP</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Txt w="light" s={34}>{wakeFmt.time}</Txt>{wakeFmt.suffix ? <Txt w="bold" s={12} c={colors.textMuted}>{wakeFmt.suffix}</Txt> : null}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <GlassPill label="−15m" onPress={() => shiftWake(-15)} /><GlassPill label="+15m" onPress={() => shiftWake(15)} />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt w="bold" s={10} c={colors.textMuted} style={{ letterSpacing: 1 }}>SELECT SLEEP CYCLES (90 MIN)</Txt>
            <Txt s={10} c={colors.textDim}>{LATENCY}m to fall asleep incl.</Txt>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {CYCLES.map((c) => {
              const on = settings.cycles === c.n;
              return (
                <Pressable key={c.n} onPress={() => update({ cycles: c.n })} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16, backgroundColor: on ? colors.primary : colors.surface, borderWidth: 1, borderColor: on ? colors.primary : colors.border }}>
                  <Txt w="bold" s={13} c={on ? '#fff' : colors.textMuted}>{c.label}{c.n === 5 ? ' ★' : ''}</Txt>
                  <Txt s={10} c={on ? '#e9ddff' : colors.textDim}>({c.n} cycles)</Txt>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ backgroundColor: colors.surfaceHigh, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="bed-outline" size={13} color={colors.secondary} />
            <Txt w="semibold" s={10} c={colors.textMuted} style={{ letterSpacing: 1 }}>RECOMMENDED BEDTIME</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
            <Txt w="light" s={42}>{bedFmt.time}</Txt>{bedFmt.suffix ? <Txt w="bold" s={14} c={colors.secondary}>{bedFmt.suffix}</Txt> : null}
          </View>
          <Txt w="medium" s={11} c={colors.secondary} style={{ marginTop: 2 }}>Bedtime in <Txt w="bold" s={11}>{formatCountdown(untilBed)}</Txt></Txt>
        </View>

        <Button title="Set Sleep Routine & Wake Alarm" icon="alarm-outline" variant="gradient" onPress={setRoutine} />
      </GlassCard>

      <GlassCard padding={14} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: colors.secondary + '26', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="pulse" size={18} color={colors.secondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt w="bold" s={12}>Circadian Harmony</Txt>
          <Txt s={10} c={colors.textMuted}>{history.length ? `${streak}-day on-time streak • wake rate ${stats.wakeRate}%` : 'Your streak and wake rate appear after your first alarm.'}</Txt>
        </View>
      </GlassCard>

      <View style={{ gap: 10 }}>
        <Txt w="bold" s={11} c={colors.textMuted} style={{ letterSpacing: 1, paddingHorizontal: 4 }}>ROUTINE AUTOMATION</Txt>
        <Row icon="notifications-outline" title="Daily Bedtime Reminder" sub="30 min before bedtime" right={<AuroraSwitch value={settings.bedtimeReminder} onValueChange={(v) => toggleReminder('bedtimeReminder', v)} />} />
        <Row icon="remove-circle-outline" title="Wind-Down Reminder" sub="60 min before: dim screen, mute notifications" right={<AuroraSwitch value={settings.windDown} onValueChange={(v) => toggleReminder('windDown', v)} />} />
        <Row icon="headset-outline" tint={colors.primary} title="Sleep Soundscape" sub="Slow ambient pad (loops)" right={
          <Pressable onPress={toggleSound} style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: colors.surfaceHigh, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={sleepOn ? 'pause' : 'play'} size={14} color={colors.secondary} />
          </Pressable>} />
      </View>

      <GlassCard padding={16} style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt w="bold" s={12}>Wind-down checklist</Txt>
          <Txt mono s={11} c={colors.secondary}>{checked.length}/{CHECKS.length}</Txt>
        </View>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surface, overflow: 'hidden' }}>
          <View style={{ width: `${(checked.length / CHECKS.length) * 100}%`, height: '100%', backgroundColor: colors.secondary, borderRadius: 4 }} />
        </View>
        {CHECKS.map(([name, icon]) => {
          const on = checked.includes(name);
          return (
            <Pressable key={name} onPress={() => setChecked((c) => (on ? c.filter((x) => x !== name) : [...c, name]))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
              <View style={{ width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.secondary : colors.surface, borderWidth: 1, borderColor: on ? colors.secondary : colors.border }}>
                <Ionicons name={on ? 'checkmark' : (icon as any)} size={14} color={on ? colors.onSecondary : colors.textMuted} />
              </View>
              <Txt w="medium" s={12} c={on ? colors.textMuted : colors.text} style={{ textDecorationLine: on ? 'line-through' : 'none' }}>{name}</Txt>
            </Pressable>
          );
        })}
        {checked.length === CHECKS.length ? <Txt w="semibold" s={12} c={colors.secondary} style={{ textAlign: 'center' }}>All set — sleep well 🌙</Txt> : null}
      </GlassCard>

      <GlassCard padding={16}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Ionicons name="bulb-outline" size={15} color={colors.amber} /><Txt w="bold" s={12}>Why 90-minute cycles?</Txt>
        </View>
        <Txt s={11} c={colors.textMuted} style={{ lineHeight: 17 }}>
          Waking in the middle of deep slow-wave sleep causes sleep inertia (morning grogginess). Planning around complete cycles helps you wake up more alert.
        </Txt>
      </GlassCard>
    </ScreenContainer>
  );
}

function Row({ icon, title, sub, right, tint }: { icon: any; title: string; sub: string; right: React.ReactNode; tint?: string }) {
  const { colors } = useTheme();
  const t = tint ?? colors.textMuted;
  return (
    <GlassCard padding={14} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
        <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={16} color={t} /></View>
        <View style={{ flex: 1 }}><Txt w="semibold" s={12}>{title}</Txt><Txt s={10} c={colors.textMuted}>{sub}</Txt></View>
      </View>
      {right}
    </GlassCard>
  );
}
