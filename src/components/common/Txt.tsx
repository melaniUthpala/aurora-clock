import React from 'react';
import { Platform, Text, TextProps } from 'react-native';
import { fonts } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

type Props = TextProps & { w?: keyof typeof fonts; s?: number; c?: string; mono?: boolean };

export default function Txt({ w = 'regular', s = 14, c, mono, style, ...rest }: Props) {
  const { colors } = useTheme();
  const family = mono ? Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }) : fonts[w];
  return <Text {...rest} style={[{ fontFamily: family, fontSize: s, lineHeight: Math.round(s * 1.35), color: c ?? colors.text }, mono && w === 'bold' ? { fontWeight: '700' } : null, style]} />;
}
