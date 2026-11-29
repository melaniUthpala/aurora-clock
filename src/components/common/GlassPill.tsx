import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Txt from './Txt';
import Press3D from './Press3D';
import { useTheme } from '../../context/ThemeContext';
import { neutral } from '../../utils/color';

type Props = { label?: string; icon?: any; color?: string; onPress?: () => void; style?: StyleProp<ViewStyle>; dot?: boolean; size?: number };

export default function GlassPill({ label, icon, color, onPress, style, dot, size = 11 }: Props) {
  const { colors } = useTheme();
  const c = color ?? colors.textMuted;
  const inner = (
    <>
      {dot ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c }} /> : null}
      {icon ? <Ionicons name={icon} size={size + 2} color={c} /> : null}
      {label ? <Txt w="semibold" s={size} c={c} numberOfLines={1}>{label}</Txt> : null}
    </>
  );
  const rowStyle = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6, paddingHorizontal: 10, paddingVertical: 6 };
  if (onPress) {
    const n = neutral(colors.surfaceHigh, colors.mode);
    return (
      <Press3D onPress={onPress} radius={999} depth={3} face={n.face} edge={n.edge} style={style}>
        <View style={rowStyle}>{inner}</View>
      </Press3D>
    );
  }
  return (
    <View style={[rowStyle, { borderRadius: 999, backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: color ? color + '44' : colors.border }, style]}>{inner}</View>
  );
}
