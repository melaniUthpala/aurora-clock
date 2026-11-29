import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Txt from './Txt';
import Press3D from './Press3D';
import { useTheme } from '../../context/ThemeContext';
import { neutral, shade, tone } from '../../utils/color';

type Props = {
  title: string; subtitle?: string; icon?: any; onPress?: () => void; onLongPress?: () => void;
  variant?: 'gradient' | 'glass' | 'danger' | 'ghost'; style?: StyleProp<ViewStyle>; disabled?: boolean; size?: 'md' | 'sm';
};

export default function Button({ title, subtitle, icon, onPress, onLongPress, variant = 'glass', style, disabled, size = 'md' }: Props) {
  const { colors } = useTheme();
  const night = colors.mode === 'night';
  const fg = variant === 'gradient' ? '#ffffff' : variant === 'danger' ? colors.accent : variant === 'ghost' ? colors.textMuted : colors.text;
  const danger = tone(colors.accent, colors.mode);
  const base = variant === 'ghost' ? neutral(colors.surface, colors.mode) : neutral(colors.surfaceHigh, colors.mode);
  const iconSize = size === 'md' ? 16 : 14;
  return (
    <Press3D onPress={onPress} onLongPress={onLongPress} delayLongPress={600} disabled={disabled} style={style} radius={size === 'md' ? 16 : 12} depth={size === 'md' ? 5 : 3}
      gradient={variant === 'gradient' ? [night ? shade(colors.secondary, -0.2) : colors.secondary, colors.primary] : undefined}
      face={variant === 'danger' ? danger.face : base.face}
      edge={variant === 'gradient' ? shade(colors.primary, -0.55) : variant === 'danger' ? danger.edge : base.edge}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: size === 'md' ? 13 : 8, paddingHorizontal: size === 'md' ? 10 : 8 }}>
        {icon ? <Ionicons name={icon} size={iconSize} color={variant === 'glass' ? colors.secondary : fg} /> : null}
        <View style={{ flexShrink: 1 }}>
          <Txt w="bold" s={size === 'md' ? 13 : 12} c={fg} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{title}</Txt>
          {subtitle ? <Txt s={10} c={variant === 'danger' ? colors.accent : colors.textMuted} numberOfLines={1}>{subtitle}</Txt> : null}
        </View>
      </View>
    </Press3D>
  );
}
