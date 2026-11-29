import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

type Props = {
  children?: React.ReactNode; face?: string; edge: string; gradient?: [string, string]; radius?: number; depth?: number;
  onPress?: () => void; onLongPress?: () => void; onPressIn?: () => void; onPressOut?: () => void; delayLongPress?: number;
  disabled?: boolean; haptic?: boolean; style?: StyleProp<ViewStyle>; faceStyle?: StyleProp<ViewStyle>;
};

// A "physical" button: a coloured edge underneath, and a face that sinks into it when pressed.
export default function Press3D({ children, face, edge, gradient, radius = 16, depth = 4, onPress, onLongPress, onPressIn, onPressOut, delayLongPress, disabled, haptic = true, style, faceStyle }: Props) {
  const y = useRef(new Animated.Value(0)).current;
  const down = () => {
    Animated.timing(y, { toValue: depth, duration: 70, useNativeDriver: true }).start();
    if (haptic) { try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {} }
    onPressIn?.();
  };
  const up = () => { Animated.spring(y, { toValue: 0, friction: 5, tension: 240, useNativeDriver: true }).start(); onPressOut?.(); };
  return (
    <Pressable disabled={disabled} onPress={onPress} onLongPress={onLongPress} delayLongPress={delayLongPress} onPressIn={down} onPressOut={up} style={[{ opacity: disabled ? 0.4 : 1 }, style]}>
      <View style={{ borderRadius: radius, backgroundColor: edge, paddingBottom: depth }}>
        <Animated.View style={[{ borderRadius: radius, overflow: 'hidden', backgroundColor: face ?? gradient?.[0], transform: [{ translateY: y }],
          borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', borderBottomColor: 'rgba(0,0,0,0.22)' }, faceStyle]}>
          {gradient ? <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '45%', backgroundColor: 'rgba(255,255,255,0.08)' }} />
          {children}
        </Animated.View>
      </View>
    </Pressable>
  );
}
