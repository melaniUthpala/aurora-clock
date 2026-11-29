import React from 'react';
import { Switch } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function AuroraSwitch({ value, onValueChange, color }: { value: boolean; onValueChange: (v: boolean) => void; color?: string }) {
  const { colors } = useTheme();
  return <Switch value={value} onValueChange={onValueChange} thumbColor="#ffffff" ios_backgroundColor={colors.surfaceHighest}
    trackColor={{ false: colors.surfaceHighest, true: color ?? colors.secondary }} />;
}
