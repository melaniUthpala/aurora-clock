import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

export default function CosmicBackground() {
  const { colors, settings } = useTheme();
  const { width: w, height: h } = useWindowDimensions();
  const stars = useMemo(() => Array.from({ length: 36 }, (_, i) => {
    const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.6789;
    return { x: (a - Math.floor(a)) * 100, y: (b - Math.floor(b)) * 100, r: 0.4 + ((i * 7) % 5) * 0.18, o: 0.2 + ((i * 13) % 6) * 0.1 };
  }), []);
  const night = colors.mode === 'night';
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="orbA" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={colors.primary} stopOpacity={night ? 0.32 : 0.2} />
          <Stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="orbB" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={colors.secondary} stopOpacity={night ? 0.24 : 0.16} />
          <Stop offset="100%" stopColor={colors.secondary} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={w * 0.1} cy={h * 0.02} r={w * 0.85} fill="url(#orbA)" />
      <Circle cx={w * 0.98} cy={h * 0.45} r={w * 0.8} fill="url(#orbB)" />
      {settings.particles && night
        ? stars.map((s, i) => <Circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" opacity={s.o} />)
        : null}
    </Svg>
  );
}
