import React from 'react';
import { ScrollView, View } from 'react-native';
import Txt from './Txt';
import Press3D from './Press3D';
import { useTheme } from '../../context/ThemeContext';
import { neutral, shade } from '../../utils/color';

type Opt<T> = { label: string; value: T };
type Props<T> = { options: Opt<T>[]; value: T; onChange: (v: T) => void; scroll?: boolean; small?: boolean; flex?: boolean };

export default function Chips<T extends string | number>({ options, value, onChange, scroll, small, flex }: Props<T>) {
  const { colors } = useTheme();
  const off = neutral(colors.surface, colors.mode);
  const row = options.map((o) => {
    const on = o.value === value;
    return (
      <Press3D key={String(o.value)} onPress={() => onChange(o.value)} radius={12} depth={3} style={flex ? { flex: 1 } : undefined}
        face={on ? colors.primary : off.face} edge={on ? shade(colors.primary, -0.5) : off.edge}>
        <View style={{ alignItems: 'center', paddingVertical: small ? 6 : 9, paddingHorizontal: small ? 10 : 14 }}>
          <Txt w={on ? 'semibold' : 'medium'} s={small ? 11 : 12} c={on ? '#fff' : colors.textMuted} numberOfLines={1}>{o.label}</Txt>
        </View>
      </Press3D>
    );
  });
  if (scroll) return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 3 }}>{row}</ScrollView>;
  return <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{row}</View>;
}
