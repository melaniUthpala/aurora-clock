import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import GlassCard from '../common/GlassCard';
import Txt from '../common/Txt';
import AuroraSwitch from '../common/Switch';
import { useTheme } from '../../context/ThemeContext';
import { Alarm, challengeName } from '../../types/alarm';
import { daysLabel, formatHM } from '../../utils/timeFormatter';

type Props = { alarm: Alarm; onPress: () => void; onLongPress: () => void; onToggle: () => void; accent?: string };

export default function AlarmCard({ alarm, onPress, onLongPress, onToggle, accent }: Props) {
  const { colors, settings } = useTheme();
  const { time, suffix } = formatHM(alarm.hour, alarm.minute, settings.use24h);
  const on = alarm.enabled;
  return (
    <GlassCard onPress={onPress} onLongPress={onLongPress} style={{ opacity: on ? 1 : 0.7 }} padding={14}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: on ? (accent ?? colors.secondary) : colors.surfaceHighest }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <View style={{ width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.primary + '26' : colors.surface }}>
            <Ionicons name={alarm.icon as any} size={19} color={on ? colors.primary : colors.textMuted} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Txt w="light" s={26} c={on ? colors.text : colors.textMuted}>{time}</Txt>
              {suffix ? <Txt w="bold" s={10} c={colors.textMuted}>{suffix}</Txt> : null}
            </View>
            <Txt w="medium" s={12} c={on ? colors.text : colors.textMuted} numberOfLines={1}>{alarm.label}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <Txt w="medium" s={10} c={on ? colors.secondary : colors.textDim}>{daysLabel(alarm.days)}</Txt>
              <Txt s={10} c={colors.textDim}>•</Txt>
              <Txt s={10} c={colors.textMuted} numberOfLines={1}>{challengeName(alarm.challenge)}</Txt>
            </View>
          </View>
        </View>
        <AuroraSwitch value={on} onValueChange={(v) => { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {} onToggle(); }} />
      </View>
    </GlassCard>
  );
}
