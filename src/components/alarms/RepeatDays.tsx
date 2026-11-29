import React from 'react';
import { Pressable, View } from 'react-native';
import Txt from '../common/Txt';
import { useTheme } from '../../context/ThemeContext';
import { DAY_LETTER, WEEK_ORDER } from '../../utils/timeFormatter';

export default function RepeatDays({ days, onChange }: { days: number[]; onChange: (d: number[]) => void }) {
  const { colors } = useTheme();
  const toggle = (d: number) => onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {WEEK_ORDER.map((d) => {
        const on = days.includes(d);
        return (
          <Pressable key={d} onPress={() => toggle(d)} style={{ width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
            backgroundColor: on ? colors.primary : colors.surface, shadowColor: colors.primary, shadowOpacity: on ? 0.5 : 0, shadowRadius: 8, elevation: on ? 4 : 0 }}>
            <Txt w={on ? 'semibold' : 'medium'} s={12} c={on ? '#fff' : colors.textDim}>{DAY_LETTER[d]}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
