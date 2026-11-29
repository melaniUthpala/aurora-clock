import React from 'react';
import Svg, { Circle, Line } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

export default function AnalogClock({ h, m, s, size = 64 }: { h: number; m: number; s: number; size?: number }) {
  const { colors } = useTheme();
  const hand = (deg: number, len: number, w: number, c: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <Line x1={50} y1={50} x2={50 + Math.cos(a) * len} y2={50 + Math.sin(a) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={47} fill={colors.surface} stroke={colors.border} strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <Line key={i} x1={50 + Math.sin(a) * 40} y1={50 - Math.cos(a) * 40} x2={50 + Math.sin(a) * 44} y2={50 - Math.cos(a) * 44} stroke={colors.textDim} strokeWidth={2} />;
      })}
      {hand(((h % 12) + m / 60) * 30, 24, 4, colors.text)}
      {hand((m + s / 60) * 6, 35, 3, colors.secondary)}
      {hand(s * 6, 38, 1.5, colors.accent)}
      <Circle cx={50} cy={50} r={3} fill={colors.primary} />
    </Svg>
  );
}
