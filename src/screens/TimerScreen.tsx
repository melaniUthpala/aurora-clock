import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import ScreenContainer from '../components/common/ScreenContainer';
import BrandHeader from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import CircularDial from '../components/common/CircularDial';
import Button from '../components/common/Button';
import Txt from '../components/common/Txt';
import PresetGrid from '../components/timer/PresetGrid';
import WheelPicker from '../components/alarms/WheelPicker';
import { useTimer } from '../context/TimerContext';
import { useTheme } from '../context/ThemeContext';
import { previewSound } from '../services/AudioService';
import { pad, splitTimer } from '../utils/timeFormatter';

export default function TimerScreen() {
  const t = useTimer();
  const { colors } = useTheme();
  const [awake, setAwake] = useState(false);
  const [h, setH] = useState(0), [m, setM] = useState(20), [s, setS] = useState(0);
  useEffect(() => { awake ? activateKeepAwakeAsync('timer') : deactivateKeepAwake('timer'); return () => { deactivateKeepAwake('timer'); }; }, [awake]);

  const active = t.status === 'running' || t.status === 'paused';
  const shown = splitTimer(t.remaining);
  const customMs = ((h * 60 + m) * 60 + s) * 1000;
  const mainTime = shown.h > 0 ? `${pad(shown.h)}:${pad(shown.m)}:${pad(shown.s)}` : `${pad(shown.m)}:${pad(shown.s)}`;
  const wrap = (v: number, d: number, mod: number) => (v + d + mod) % mod;

  return (
    <ScreenContainer tabBar header={<BrandHeader icon="hourglass" />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <View style={{ gap: 3, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt w="bold" s={22}>Timer</Txt>
            {active ? <GlassPill dot label={t.status === 'running' ? 'Running' : 'Paused'} color={colors.secondary} size={10} /> : null}
          </View>
          <Txt s={11} c={colors.textMuted} numberOfLines={2}>Counts down even if the app is closed</Txt>
        </View>
        <GlassPill icon={awake ? 'eye' : 'eye-off-outline'} label="Keep Awake" size={10} color={awake ? colors.secondary : colors.textMuted} onPress={() => setAwake((a) => !a)} style={{ flexShrink: 0 }} />
      </View>

      <GlassCard padding={24} radius={28} style={{ alignItems: 'center' }}>
        <CircularDial size={236} progress={active ? t.progress : 0} id="timerDial" stops={[colors.secondary, colors.primary, '#ec4899']}>
          <Txt w="light" s={(active ? shown.h > 0 : true) ? 34 : 44} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ maxWidth: '88%' }}>{active ? mainTime : `${pad(h)}:${pad(m)}:${pad(s)}`}</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.secondary }} />
            <Txt w="medium" s={11} c={colors.textMuted}>{active ? t.label : 'Ready'}</Txt>
            <Txt mono s={10} c={colors.textDim}>{Math.round((active ? t.totalMs : customMs) / 60000)}m total</Txt>
          </View>
        </CircularDial>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, alignSelf: 'stretch' }}>
          <Button title="Reset" icon="stop-circle-outline" onPress={t.reset} disabled={!active} style={{ flex: 1 }} />
          {t.status === 'running'
            ? <Button title="Pause" icon="pause" variant="gradient" onPress={t.pause} style={{ flex: 1.5 }} />
            : t.status === 'paused'
              ? <Button title="Resume" icon="play" variant="gradient" onPress={t.resume} style={{ flex: 1.5 }} />
              : <Button title="Start" icon="play" variant="gradient" disabled={customMs <= 0} onPress={() => t.start(customMs, 'Custom Timer')} style={{ flex: 1.5 }} />}
          <Button title="+1m" icon="add" onPress={t.addMinute} disabled={!active} style={{ flex: 1 }} />
        </View>
      </GlassCard>

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 }}>
          <Ionicons name="flash" size={13} color={colors.secondary} />
          <Txt w="bold" s={12} style={{ letterSpacing: 1 }}>INSTANT PRESETS</Txt>
        </View>
        <PresetGrid onPick={(min, name) => { setH(Math.floor(min / 60)); setM(min % 60); setS(0); t.start(min * 60000, name); }} />
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ionicons name="options" size={13} color={colors.secondary} /><Txt w="bold" s={12} style={{ letterSpacing: 1 }}>CUSTOM INTERVAL</Txt></View>
          <Txt mono s={10} c={colors.textDim}>H : M : S</Txt>
        </View>
        <GlassCard padding={16} style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
            <WheelPicker label="hours" count={24} value={h} onChange={setH} width={80} />
            <WheelPicker label="mins" count={60} value={m} onChange={setM} accent width={80} />
            <WheelPicker label="secs" count={60} value={s} onChange={setS} width={80} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, borderRadius: 14, padding: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.secondary + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="notifications-outline" size={15} color={colors.secondary} /></View>
              <View><Txt w="semibold" s={12}>Ethereal Chime</Txt><Txt s={10} c={colors.textMuted}>Fades in when time is up</Txt></View>
            </View>
            <Pressable onPress={() => previewSound('chime', 2500)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8, borderRadius: 10, backgroundColor: colors.glassStrong }}>
              <Ionicons name="volume-high" size={13} color={colors.secondary} /><Txt s={11} c={colors.textMuted}>Sample</Txt>
            </Pressable>
          </View>
          <Button title={`Set & Launch ${h ? `${h}h ` : ''}${m}m${s ? ` ${s}s` : ''} Timer`} icon="play" variant="gradient" disabled={customMs <= 0}
            onPress={() => t.start(customMs, 'Custom Timer')} />
        </GlassCard>
      </View>

      <GlassCard padding={14} style={{ flexDirection: 'row', gap: 12 }}>
        <Ionicons name="shield-checkmark-outline" size={18} color={colors.secondary} />
        <View style={{ flex: 1 }}>
          <Txt w="semibold" s={12}>Background persistence</Txt>
          <Txt s={10} c={colors.textMuted} style={{ lineHeight: 15 }}>A notification is scheduled for when the timer ends, so you are alerted even if the app is closed.</Txt>
        </View>
      </GlassCard>
    </ScreenContainer>
  );
}
