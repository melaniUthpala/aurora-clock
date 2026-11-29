import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Txt from '../common/Txt';
import Press3D from '../common/Press3D';
import { useTheme } from '../../context/ThemeContext';
import { neutral } from '../../utils/color';

export const PRESETS = [
  { min: 1, name: 'Espresso Pull', icon: 'cafe-outline' },
  { min: 3, name: 'Tea Infusion', icon: 'cafe' },
  { min: 5, name: 'Power Reset', icon: 'leaf-outline' },
  { min: 10, name: 'Meditation', icon: 'flower-outline' },
  { min: 15, name: 'Power Nap', icon: 'bed-outline' },
  { min: 25, name: 'Pomodoro', icon: 'nutrition-outline' },
  { min: 30, name: 'Deep Work', icon: 'bulb-outline' },
  { min: 45, name: 'Study Block', icon: 'book-outline' },
];

export default function PresetGrid({ onPick }: { onPick: (min: number, name: string) => void }) {
  const { colors } = useTheme();
  const n = neutral(colors.surface, colors.mode);
  const tints = [colors.secondary, colors.primary, colors.accent];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {PRESETS.map((p, i) => {
        const t = tints[i % 3];
        return (
          <Press3D key={p.min} onPress={() => onPick(p.min, p.name)} face={n.face} edge={n.edge} radius={18} depth={4} style={{ width: '31%', flexGrow: 1 }}>
            <View style={{ padding: 12 }}>
              <View style={{ width: 28, height: 28, borderRadius: 10, backgroundColor: t + '26', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={p.icon as any} size={14} color={t} />
              </View>
              <Txt w="semibold" s={14} style={{ marginTop: 8 }}>{p.min} min</Txt>
              <Txt s={10} c={colors.textMuted} numberOfLines={1}>{p.name}</Txt>
            </View>
          </Press3D>
        );
      })}
    </View>
  );
}
