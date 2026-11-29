import React from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';

type Props = {
  children?: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; onLongPress?: () => void;
  strong?: boolean; radius?: number; padding?: number; border?: string; tint?: string;
};

export default function GlassCard({ children, style, onPress, onLongPress, strong, radius = 20, padding = 16, border, tint }: Props) {
  const { colors, settings } = useTheme();
  const box: ViewStyle = {
    borderRadius: radius, borderWidth: 1, borderColor: border ?? colors.border, padding, overflow: 'hidden',
    backgroundColor: tint ?? (strong ? colors.glassStrong : colors.glass),
  };
  const blur = settings.glassBlur && Platform.OS === 'ios' ? (
    <BlurView intensity={25} tint={colors.mode === 'night' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
  ) : null;
  if (onPress || onLongPress) {
    return (
      <Pressable onPress={onPress} onLongPress={onLongPress} style={({ pressed }) => [box, style, pressed && { opacity: 0.85 }]}>
        {blur}{children}
      </Pressable>
    );
  }
  return <View style={[box, style]}>{blur}{children}</View>;
}
