import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ScreenContainer from '../components/common/ScreenContainer';
import { StackHeader } from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import Chips from '../components/common/Chips';
import Button from '../components/common/Button';
import AuroraSwitch from '../components/common/Switch';
import Txt from '../components/common/Txt';
import RepeatDays from '../components/alarms/RepeatDays';
import WheelPicker from '../components/alarms/WheelPicker';
import SoundPickerModal from '../components/alarms/SoundPickerModal';
import Slider from '../components/common/Slider';
import Press3D from '../components/common/Press3D';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { neutral, shade } from '../utils/color';
import { newAlarmTemplate, useAlarms } from '../context/AlarmContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { ALARM_ICONS, Alarm, CHALLENGES } from '../types/alarm';
import { SOUND_LIST, alarmSoundName } from '../constants/sounds';
import { previewSound, stopSound } from '../services/AudioService';
import { daysLabel, formatCountdown, nextOccurrence } from '../utils/timeFormatter';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Section({ icon, title, right, children }: { icon: any; title: string; right?: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <GlassCard padding={16} radius={20} style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Ionicons name={icon} size={14} color={colors.secondary} />
          <Txt w="bold" s={11} c={colors.textMuted} numberOfLines={1} style={{ letterSpacing: 1, textTransform: 'uppercase' }}>{title}</Txt>
        </View>
        {right ? <Txt w="medium" s={11} c={colors.secondary} numberOfLines={1} style={{ flex: 1, textAlign: 'right', marginLeft: 12 }}>{right}</Txt> : null}
      </View>
      {children}
    </GlassCard>
  );
}

export default function AddEditAlarmScreen() {
  const nav = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'AddEditAlarm'>>();
  const { colors, settings, update } = useTheme();
  const { alarms, addAlarm, updateAlarm, deleteAlarm } = useAlarms();
  const existing = params?.alarmId ? alarms.find((a) => a.id === params.alarmId) : undefined;
  const [d, setD] = useState<Alarm>(() => existing ?? {
    ...newAlarmTemplate(), id: 'draft', sound: settings.defaultSound, rampSeconds: settings.rampSeconds,
  });
  const set = (p: Partial<Alarm>) => setD((x) => ({ ...x, ...p }));
  const [soundOpen, setSoundOpen] = useState(false);
  const close = () => { stopSound(); nav.goBack(); };

  const use24 = settings.use24h;
  const pm = d.hour >= 12;
  const dispH = use24 ? d.hour : d.hour % 12 || 12;
  const shiftMinutes = (delta: number) => { const t = (d.hour * 60 + d.minute + delta + 1440) % 1440; set({ hour: Math.floor(t / 60), minute: t % 60 }); };

  const next = nextOccurrence(d);
  const preset = daysLabel(d.days);

  const save = () => {
    stopSound();
    if (existing) updateAlarm({ ...d, enabled: true }); else addAlarm({ ...d, enabled: true });
    nav.goBack();
  };
  const test = () => nav.navigate('AlarmRing', { alarmId: d.id, preview: true, previewAlarm: d });
  const remove = () => Alert.alert('Delete alarm?', d.label, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { deleteAlarm(d.id); close(); } },
  ]);
  const play = (id = d.sound, cs = d.customSound) => previewSound(id, 3500, id === 'custom' ? cs?.uri : undefined, d.volume);
  const pickSong = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
      if (res.canceled || !res.assets?.[0]) return;
      const a = res.assets[0];
      let uri = a.uri;
      try { const dest = new File(Paths.document, `song-${Date.now()}.${(a.name.split('.').pop() || 'mp3').toLowerCase()}`); new File(uri).copy(dest); uri = dest.uri; } catch {}
      const cs = { uri, name: a.name.replace(/\.[^.]+$/, '') };
      set({ sound: 'custom', customSound: cs });
      play('custom', cs);
    } catch (e) { Alert.alert('Could not open your music', String(e)); }
  };
  const nb = neutral(colors.surface, colors.mode);

  return (
    <ScreenContainer header={
      <View>
        <StackHeader title={existing ? 'Edit Alarm' : 'New Alarm'} subtitle="Wake-up setup" onBack={close} right={<View />} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 }}>
          <Button title="Cancel" variant="ghost" size="sm" onPress={close} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="time-outline" size={13} color={colors.secondary} />
            <Txt s={11} c={colors.textMuted}>{next ? <>Rings in <Txt w="bold" s={11} c={colors.secondary}>{formatCountdown(next.getTime() - Date.now())}</Txt></> : 'Pick a time'}</Txt>
          </View>
          <Button title="Save" variant="gradient" size="sm" onPress={save} />
        </View>
      </View>
    }>
      <GlassCard padding={18} radius={26} style={{ alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="moon" size={13} color={colors.primary} />
            <Txt w="bold" s={11} c={colors.textMuted} style={{ letterSpacing: 1 }}>WAKE TIME</Txt>
          </View>
          <Chips small options={[{ label: '12H', value: 0 }, { label: '24H', value: 1 }]} value={use24 ? 1 : 0} onChange={(v) => update({ use24h: v === 1 })} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginVertical: 8 }}>
          <WheelPicker key={use24 ? 'h24' : 'h12'} count={use24 ? 24 : 12} start={use24 ? 0 : 1} value={dispH} label="hour"
            onChange={(v) => set({ hour: use24 ? v : (v % 12) + (pm ? 12 : 0) })} />
          <Txt w="light" s={40} c={colors.secondary}>:</Txt>
          <WheelPicker count={60} value={d.minute} accent label="min" onChange={(v) => set({ minute: v })} />
          {!use24 ? (
            <View style={{ gap: 8, marginLeft: 6 }}>
              {(['AM', 'PM'] as const).map((p) => {
                const on = (p === 'PM') === pm;
                return (
                  <Press3D key={p} onPress={() => { if (!on) set({ hour: (d.hour + 12) % 24 }); }} radius={12} depth={3}
                    face={on ? colors.primary : neutral(colors.surface, colors.mode).face} edge={on ? shade(colors.primary, -0.5) : neutral(colors.surface, colors.mode).edge}>
                    <View style={{ paddingHorizontal: 14, paddingVertical: 9 }}><Txt w={on ? 'bold' : 'medium'} s={12} c={on ? '#fff' : colors.textDim}>{p}</Txt></View>
                  </Press3D>
                );
              })}
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border, alignSelf: 'stretch', justifyContent: 'center' }}>
          {[-15, -5, 5, 15].map((m) => <GlassPill key={m} label={`${m > 0 ? '+' : ''}${m}m`} onPress={() => shiftMinutes(m)} color={colors.textMuted} />)}
        </View>
      </GlassCard>

      <Section icon="calendar-outline" title="Repeat Days" right={preset}>
        <RepeatDays days={d.days} onChange={(days) => set({ days })} />
        <Chips small options={[
          { label: 'Once', value: 'once' }, { label: 'Daily', value: 'daily' }, { label: 'Mon–Fri', value: 'wk' }, { label: 'Weekend', value: 'we' },
        ]} value={d.days.length === 0 ? 'once' : d.days.length === 7 ? 'daily' : preset === 'Mon – Fri' ? 'wk' : preset === 'Sat, Sun' ? 'we' : ''}
          onChange={(v) => set({ days: v === 'once' ? [] : v === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : v === 'wk' ? [1, 2, 3, 4, 5] : [0, 6] })} />
      </Section>

      <Section icon="pricetag-outline" title="Alarm Label">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.bg + 'aa', borderRadius: 14, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 }}>
          <Ionicons name={d.icon as any} size={16} color={colors.primary} />
          <TextInput value={d.label} onChangeText={(label) => set({ label })} placeholder="Alarm name" placeholderTextColor={colors.textDim} maxLength={40}
            style={{ flex: 1, color: colors.text, paddingVertical: 12, fontSize: 13 }} />
          {d.label ? <Pressable onPress={() => set({ label: '' })}><Ionicons name="close" size={16} color={colors.textDim} /></Pressable> : null}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {ALARM_ICONS.map((i) => (
            <Pressable key={i} onPress={() => set({ icon: i })} style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
              backgroundColor: d.icon === i ? colors.primary + '33' : colors.surface, borderWidth: 1, borderColor: d.icon === i ? colors.primary : 'transparent' }}>
              <Ionicons name={i as any} size={16} color={d.icon === i ? colors.primary : colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </Section>

      <Section icon="musical-notes-outline" title="Sound & Vibration">
        <Press3D onPress={() => setSoundOpen(true)} radius={14} depth={4} face={nb.face} edge={nb.edge}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: colors.secondary + '26', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={(d.sound === 'custom' ? 'musical-note' : SOUND_LIST.find((s) => s.id === d.sound)?.icon ?? 'musical-notes-outline') as any} size={18} color={colors.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt w="semibold" s={13} numberOfLines={1}>{alarmSoundName(d)}</Txt>
              <Txt s={10} c={colors.textMuted}>Tap to change sound or pick your own song</Txt>
            </View>
            <Pressable onPress={() => play()} hitSlop={8} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="play" size={15} color={colors.onSecondary} />
            </Pressable>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Press3D>
        <View style={{ gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name={d.volume < 0.4 ? 'volume-low' : 'volume-high'} size={15} color={colors.secondary} /><Txt s={11} c={colors.textMuted}>Volume</Txt></View>
            <Txt mono w="bold" s={13} c={colors.secondary}>{Math.round(d.volume * 100)}%</Txt>
          </View>
          <Slider value={d.volume} onChange={(volume) => set({ volume })} onComplete={(v) => previewSound(d.sound, 2500, d.sound === 'custom' ? d.customSound?.uri : undefined, v)} />
          <Txt s={11} c={colors.textMuted}>Gradual ramp (crescendo)</Txt>
          <Chips small scroll options={[{ label: 'Off', value: 0 }, { label: '10s', value: 10 }, { label: '30s', value: 30 }, { label: '60s', value: 60 }, { label: '120s', value: 120 }]} value={d.rampSeconds} onChange={(rampSeconds) => set({ rampSeconds })} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
          <View><Txt w="medium" s={12}>Vibration</Txt><Txt s={10} c={colors.textDim}>Pattern: {settings.haptic === 'heartbeat' ? 'Heartbeat Sync' : 'Strong Rhythm'}</Txt></View>
          <AuroraSwitch value={d.vibrate} onValueChange={(vibrate) => set({ vibrate })} />
        </View>
      </Section>

      <Section icon="bulb-outline" title="Wake-up Challenge" right={CHALLENGES.find((c) => c.id === d.challenge)?.name}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {CHALLENGES.map((c) => {
            const on = d.challenge === c.id;
            return (
              <Pressable key={c.id} onPress={() => set({ challenge: c.id })} style={{ width: '48%', flexGrow: 1, padding: 12, borderRadius: 14, borderWidth: 1,
                borderColor: on ? colors.primary + '99' : colors.border, backgroundColor: on ? colors.primary + '26' : colors.surface }}>
                <Ionicons name={c.icon as any} size={18} color={on ? colors.primary : colors.textMuted} />
                <Txt w="semibold" s={12} c={on ? colors.text : colors.textMuted} style={{ marginTop: 8 }}>{c.name}</Txt>
                <Txt s={10} c={colors.textDim}>{c.desc}</Txt>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section icon="bed-outline" title="Snooze Duration" right={`Max ${d.maxSnoozes} cycles`}>
        <Chips flex options={[{ label: '1 min', value: 1 }, { label: '5 min', value: 5 }, { label: '10 min', value: 10 }, { label: '15 min', value: 15 }]} value={d.snoozeMinutes} onChange={(snoozeMinutes) => set({ snoozeMinutes })} />
      </Section>

      <SoundPickerModal visible={soundOpen} value={d.sound} customName={d.customSound?.name}
        onSelect={(id) => { set({ sound: id }); play(id); }} onPickSong={pickSong} onClose={() => { stopSound(); setSoundOpen(false); }} />

      <Button title="Test Wake-up Experience" icon="flask-outline" onPress={test} />
      {existing ? <Button title="Delete Alarm" icon="trash-outline" variant="danger" onPress={remove} /> : null}
    </ScreenContainer>
  );
}
