import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

type Props = {
  size: number; progress: number; id: string; children?: React.ReactNode; stroke?: number; stops?: [string, string, string];
  dashed?: boolean; pulse?: boolean; marker?: number; // marker: 0..1 position of a glowing dot travelling on the ring
};

export default function CircularDial({ size, progress, id, children, stroke = 4.5, stops, dashed, pulse, marker }: Props) {
  const { colors } = useTheme();
  const r = 44, C = 2 * Math.PI * r;
  const [a, b, c] = stops ?? [colors.secondary, colors.primary, colors.accent];
  const p = Math.min(1, Math.max(0, progress));
  const inner = size * 0.8;
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!pulse) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1700, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const ang = marker != null ? (marker * 360 - 90) * (Math.PI / 180) : 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {pulse ? (
        <Animated.View style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.24] }),
          transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] }) }] }} />
      ) : null}
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={a} /><Stop offset="60%" stopColor={b} /><Stop offset="100%" stopColor={c} />
          </LinearGradient>
        </Defs>
        <Circle cx={50} cy={50} r={r} stroke={colors.track} strokeWidth={3.5} fill="none" strokeDasharray={dashed ? '1.5 2.5' : undefined} />
        {p > 0 ? (
          <Circle cx={50} cy={50} r={r} stroke={`url(#${id})`} strokeWidth={stroke} fill="none" strokeLinecap="round"
            strokeDasharray={`${C}`} strokeDashoffset={C * (1 - p)} rotation={-90} origin="50,50" />
        ) : null}
        {marker != null ? (
          <>
            <Circle cx={50 + r * Math.cos(ang)} cy={50 + r * Math.sin(ang)} r={5.5} fill={colors.secondary} opacity={0.3} />
            <Circle cx={50 + r * Math.cos(ang)} cy={50 + r * Math.sin(ang)} r={2.6} fill="#ffffff" />
          </>
        ) : null}
      </Svg>
      <View style={{ width: inner, height: inner, borderRadius: inner / 2, backgroundColor: colors.mode === 'night' ? 'rgba(14,16,31,0.9)' : 'rgba(255,255,255,0.85)',
        borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
        shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, elevation: 8 }}>
        {children}
      </View>
    </View>
  );
}
