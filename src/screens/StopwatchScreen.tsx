import React from 'react';
import { View } from 'react-native';
import ScreenContainer from '../components/common/ScreenContainer';
import BrandHeader from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import CircularDial from '../components/common/CircularDial';
import Button from '../components/common/Button';
import Txt from '../components/common/Txt';
import LapRow from '../components/stopwatch/LapRow';
import { useStopwatch } from '../context/StopwatchContext';
import { useTheme } from '../context/ThemeContext';
import { formatLap, formatStopwatch } from '../utils/timeFormatter';
import { useHaptics } from '../hooks/useHaptics';

export default function StopwatchScreen() {
  const sw = useStopwatch();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const cur = formatStopwatch(sw.currentLap);
  const total = formatLap(sw.elapsed);
  const times = sw.laps.map((l) => l.lapMs);
  const fastest = sw.laps.length > 1 ? Math.min(...times) : -1;
  const slowest = sw.laps.length > 1 ? Math.max(...times) : -1;
  const fresh = !sw.running && sw.elapsed === 0;

  return (
    <ScreenContainer tabBar header={<BrandHeader icon="stopwatch" />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View><Txt w="bold" s={22}>Stopwatch</Txt><Txt s={11} c={colors.textMuted}>High precision core</Txt></View>
        <GlassPill icon="flash" label={sw.running ? 'Running' : 'Stopped'} color={sw.running ? colors.secondary : colors.textMuted} size={10} />
      </View>

      <GlassCard padding={24} radius={28} style={{ alignItems: 'center' }}>
        <CircularDial size={250} progress={((sw.currentLap / 1000) % 60) / 60} id="swDial">
          <Txt w="bold" s={10} c={colors.secondary} style={{ letterSpacing: 2, marginBottom: 4 }}>CURRENT LAP</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Txt mono s={36} c={colors.text}>{cur.main}</Txt><Txt mono s={22} c={colors.secondary}>.{cur.cs}</Txt>
          </View>
          <Txt s={11} c={colors.textMuted} style={{ marginTop: 6 }}>Total <Txt mono w="bold" s={11}>{total}</Txt> • Lap {sw.laps.length + 1}</Txt>
        </CircularDial>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 20 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Lap" icon="flag-outline" disabled={!sw.running} onPress={() => { haptics.tap(); sw.lap(); }} style={{ flex: 1 }} />
            <Button title="Reset" icon="refresh" disabled={fresh} onPress={sw.reset} style={{ flex: 1 }} />
          </View>
          <Button title={sw.running ? 'Pause' : sw.elapsed > 0 ? 'Resume' : 'Start'} icon={sw.running ? 'pause' : 'play'} variant="gradient" onPress={() => { haptics.tap(); sw.toggle(); }} />
        </View>
      </GlassCard>

      <GlassCard padding={12} radius={16} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Txt s={10} c={colors.textMuted} style={{ flex: 1, lineHeight: 15 }}>Time is measured from timestamps, so it stays accurate when you switch tabs or lock your phone.</Txt>
      </GlassCard>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 }}>
          <Txt w="bold" s={12} style={{ letterSpacing: 1 }}>{sw.laps.length} LAPS RECORDED</Txt>
          <Txt mono s={10} c={colors.textMuted}>DELTA &amp; SPLIT</Txt>
        </View>
        {sw.laps.length === 0 ? <Txt s={12} c={colors.textDim} style={{ textAlign: 'center', paddingVertical: 16 }}>Press “Lap” while running to record a lap.</Txt>
          : sw.laps.map((l, i) => (
            <LapRow key={l.n} lap={l} prev={sw.laps[i + 1]} kind={l.lapMs === fastest ? 'fastest' : l.lapMs === slowest ? 'slowest' : 'normal'} />
          ))}
      </View>
    </ScreenContainer>
  );
}
