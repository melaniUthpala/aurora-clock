import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Txt from '../common/Txt';
import Press3D from '../common/Press3D';
import { useTheme } from '../../context/ThemeContext';
import { neutral } from '../../utils/color';
import { pad } from '../../utils/timeFormatter';

type Props = { prev: number; value: number; next: number; onUp: () => void; onDown: () => void; accent?: boolean; label?: string };

// Wheel-style column with 3D arrow buttons.
export default function TimeStepper({ prev, value, next, onUp, onDown, accent, label }: Props) {
  const { colors } = useTheme();
  const n = neutral(colors.surfaceHigh, colors.mode);
  const Arrow = ({ icon, onPress }: { icon: any; onPress: () => void }) => (
    <Press3D onPress={onPress} face={n.face} edge={n.edge} radius={12} depth={3} style={{ width: 52 }}
      faceStyle={{ height: 30, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={18} color={colors.textMuted} />
    </Press3D>
  );
  return (
    <View style={{ alignItems: 'center', minWidth: 78, gap: 4 }}>
      <Arrow icon="chevron-up" onPress={onUp} />
      <Txt w="light" s={24} c={colors.textDim}>{pad(prev)}</Txt>
      <Txt w="light" s={54} c={accent ? colors.secondary : colors.text}>{pad(value)}</Txt>
      <Txt w="light" s={24} c={colors.textDim}>{pad(next)}</Txt>
      <Arrow icon="chevron-down" onPress={onDown} />
      {label ? <Txt w="semibold" s={10} c={colors.textDim} style={{ marginTop: 2, textTransform: 'uppercase' }}>{label}</Txt> : null}
    </View>
  );
}
