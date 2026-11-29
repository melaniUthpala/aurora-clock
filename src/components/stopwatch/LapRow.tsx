import React from 'react';
import { View } from 'react-native';
import Txt from '../common/Txt';
import GlassCard from '../common/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { formatLap, pad } from '../../utils/timeFormatter';
import { Lap } from '../../context/StopwatchContext';

type Props = { lap: Lap; prev?: Lap; kind: 'fastest' | 'slowest' | 'normal' };

export default function LapRow({ lap, prev, kind }: Props) {
  const { colors } = useTheme();
  const tone = kind === 'fastest' ? colors.secondary : kind === 'slowest' ? colors.accent : colors.text;
  const delta = prev ? lap.lapMs - prev.lapMs : null;
  return (
    <GlassCard padding={12} radius={16} border={kind === 'normal' ? undefined : tone + '55'} tint={kind === 'normal' ? undefined : tone + '1a'}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: kind === 'normal' ? colors.surface : tone + '33' }}>
            <Txt mono w="bold" s={12} c={kind === 'normal' ? colors.textMuted : tone}>{pad(lap.n)}</Txt>
          </View>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Txt mono w="bold" s={14} c={tone}>{formatLap(lap.lapMs)}</Txt>
              {kind !== 'normal' ? <Txt w="bold" s={9} c={tone} style={{ textTransform: 'uppercase' }}>{kind}</Txt> : null}
            </View>
            <Txt mono s={10} c={colors.textDim}>Split: {formatLap(lap.splitMs)}</Txt>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt mono w="bold" s={11} c={delta == null ? colors.textDim : delta > 0 ? colors.accent : colors.secondary}>
            {delta == null ? 'START' : `${delta > 0 ? '+' : '-'}${(Math.abs(delta) / 1000).toFixed(2)}s`}
          </Txt>
          <Txt s={9} c={colors.textDim} style={{ textTransform: 'uppercase' }}>vs prev</Txt>
        </View>
      </View>
    </GlassCard>
  );
}
