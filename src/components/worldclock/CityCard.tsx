import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlassCard from '../common/GlassCard';
import GlassPill from '../common/GlassPill';
import Txt from '../common/Txt';
import AnalogClock from './AnalogClock';
import { useTheme } from '../../context/ThemeContext';
import { City } from '../../constants/cities';
import { dayPeriod, diffLabel, formatInTz, relativeDay, tzParts } from '../../utils/timezone';

type Props = { city: City; now: Date; homeTz: string; analog: boolean; onMenu: () => void };

export default function CityCard({ city, now, homeTz, analog, onMenu }: Props) {
  const { colors, settings } = useTheme();
  const p = tzParts(now, city.tz);
  const { time, suffix } = formatInTz(now, city.tz, settings.use24h);
  const period = dayPeriod(p.h);
  const tone = period.sun ? colors.secondary : colors.primary;
  return (
    <GlassCard padding={14} onLongPress={onMenu}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Txt s={28}>{city.flag}</Txt>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt w="semibold" s={16} numberOfLines={1}>{city.name}</Txt>
          <Txt s={11} c={colors.textMuted} numberOfLines={1}>{city.country} • {relativeDay(now, city.tz, homeTz)}</Txt>
          <View style={{ flexDirection: 'row', marginTop: 4 }}><GlassPill label={diffLabel(now, city.tz, homeTz)} color={tone} size={10} /></View>
        </View>
        {analog ? <AnalogClock h={p.h} m={p.mi} s={p.s} size={66} /> : (
          <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Ionicons name={period.sun ? 'sunny-outline' : 'moon'} size={12} color={tone} />
              <Txt w="semibold" s={22}>{time}</Txt>
            </View>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {suffix ? <Txt w="bold" s={10} c={colors.textMuted}>{suffix}</Txt> : null}
              <Txt w="semibold" s={9} c={tone} style={{ letterSpacing: 0.5 }}>{period.label}</Txt>
            </View>
          </View>
        )}
        <Pressable onPress={onMenu} hitSlop={10}><Ionicons name="ellipsis-vertical" size={16} color={colors.textDim} /></Pressable>
      </View>
    </GlassCard>
  );
}
