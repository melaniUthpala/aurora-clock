import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Palette } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

// Builds a themed StyleSheet that re-computes when the palette (Night/Dawn) changes.
export function useStyles<T extends Record<string, any>>(factory: (c: Palette) => T): T {
  const { colors } = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => StyleSheet.create(factory(colors)) as unknown as T, [colors]);
}
