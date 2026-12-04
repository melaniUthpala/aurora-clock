import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

type Props = { value: number; min?: number; max?: number; onChange: (v: number) => void; onComplete?: (v: number) => void };

// Drag anywhere on the bar to set the value.
export default function Slider({ value, min = 0.1, max = 1, onChange, onComplete }: Props) {
  const { colors } = useTheme();
  const [w, setW] = useState(1);
  const width = useRef(1);
  const start = useRef(0);
  const cb = useRef({ onChange, onComplete });
  cb.current = { onChange, onComplete };
  const last = useRef(value);

  const setFromX = (x: number) => {
    const f = Math.min(1, Math.max(0, x / width.current));
    const v = Math.round((min + (max - min) * f) * 100) / 100;
    last.current = v;
    cb.current.onChange(v);
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { start.current = e.nativeEvent.locationX; setFromX(start.current); },
    onPanResponderMove: (_, g) => setFromX(start.current + g.dx),
    onPanResponderRelease: () => cb.current.onComplete?.(last.current),
  }), []);

  const f = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return (
    <View {...pan.panHandlers} onLayout={(e) => { width.current = e.nativeEvent.layout.width; setW(e.nativeEvent.layout.width); }}
      style={{ height: 44, justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ height: 10, borderRadius: 5, backgroundColor: colors.surfaceHighest, overflow: 'hidden' }}>
        <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${f * 100}%`, height: '100%' }} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, f * w - 14), width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff',
        borderWidth: 3, borderColor: colors.secondary, shadowColor: colors.secondary, shadowOpacity: 0.7, shadowRadius: 8, elevation: 6 }} />
    </View>
  );
}
