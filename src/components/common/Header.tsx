import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'react-native';
import Txt from './Txt';
import Avatar from './Avatar';
import { useTheme } from '../../context/ThemeContext';

export default function BrandHeader({ icon = 'alarm', onBell, dot, extra }: { icon?: any; onBell?: () => void; dot?: boolean; extra?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Image source={require('../../../assets/aurora-logo.png')} style={{ width: 36, height: 36, borderRadius: 11 }} />
        <View>
          <Txt w="bold" s={13} style={{ letterSpacing: 2 }}>AURORA</Txt>
          <Txt s={10} c={colors.textMuted}>Alarms</Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {extra}
        <Pressable onPress={onBell} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="notifications-outline" size={15} color={colors.textMuted} />
          {dot ? <View style={{ position: 'absolute', top: 7, right: 8, width: 6, height: 6, borderRadius: 3, backgroundColor: colors.secondary }} /> : null}
        </Pressable>
        <Avatar />
      </View>
    </View>
  );
}

export function StackHeader({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack: () => void; right?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
        <Pressable onPress={onBack} hitSlop={10} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={16} color={colors.textMuted} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Txt w="semibold" s={14}>{title}</Txt>
          {subtitle ? <Txt s={10} c={colors.textMuted}>{subtitle}</Txt> : null}
        </View>
      </View>
      {right ?? <Avatar />}
    </View>
  );
}
