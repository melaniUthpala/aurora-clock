import React, { useEffect, useRef } from 'react';
import { Animated, NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Txt from '../common/Txt';
import { useTheme } from '../../context/ThemeContext';
import { pad } from '../../utils/timeFormatter';

const H = 48;        // row height
const VISIBLE = 5;   // rows shown
const REPEAT = 5;    // values are repeated so it feels endless

type Props = { count: number; value: number; onChange: (v: number) => void; start?: number; format?: (v: number) => string; label?: string; accent?: boolean; width?: number };

function WheelItem({ item, index, y, text, color }: { item: number; index: number; y: Animated.Value; text: string; color: string }) {
  const c = index * H;
  const ir = [c - 2 * H, c - H, c, c + H, c + 2 * H];
  const opacity = y.interpolate({ inputRange: ir, outputRange: [0.18, 0.45, 1, 0.45, 0.18], extrapolate: 'clamp' });
  const scale = y.interpolate({ inputRange: ir, outputRange: [0.7, 0.85, 1.1, 0.85, 0.7], extrapolate: 'clamp' });
  return (
    <Animated.View style={{ height: H, alignItems: 'center', justifyContent: 'center', opacity, transform: [{ scale }] }}>
      <Txt w="light" s={36} c={color}>{text}</Txt>
    </Animated.View>
  );
}

// Endless scroll wheel: swipe/fling to spin, it snaps to the nearest value and gives a tick of haptic feedback.
export default function WheelPicker({ count, value, onChange, start = 0, format = pad, label, accent, width = 84 }: Props) {
  const { colors } = useTheme();
  const y = useRef(new Animated.Value(0)).current;
  const list = useRef<any>(null);
  const inited = useRef(false);
  const idxRef = useRef((Math.floor(REPEAT / 2)) * count + (value - start));
  const lastTick = useRef(-1);
  const data = React.useMemo(() => Array.from({ length: count * REPEAT }, (_, i) => (i % count) + start), [count, start]);

  // keep the wheel in sync when the value is changed from outside (e.g. +5m buttons, AM/PM)
  useEffect(() => {
    const current = ((idxRef.current % count) + count) % count + start;
    if (current !== value) {
      const target = Math.floor(REPEAT / 2) * count + (value - start);
      idxRef.current = target;
      list.current?.scrollTo({ y: target * H, animated: true });
    }
  }, [value]);

  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y } } }], {
    useNativeDriver: true,
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.round(e.nativeEvent.contentOffset.y / H);
      if (i !== lastTick.current) { lastTick.current = i; try { Haptics.selectionAsync(); } catch {} }
    },
  });
  const settle = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    let i = Math.round(e.nativeEvent.contentOffset.y / H);
    i = Math.max(0, Math.min(data.length - 1, i));
    const v = data[i];
    // jump back to the middle copy so the user never reaches the end
    if (i < count || i >= count * (REPEAT - 1)) {
      const mid = Math.floor(REPEAT / 2) * count + (v - start);
      idxRef.current = mid;
      list.current?.scrollTo({ y: mid * H, animated: false });
    } else idxRef.current = i;
    if (v !== value) onChange(v);
  };

  const initial = Math.floor(REPEAT / 2) * count + (value - start);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width, height: H * VISIBLE }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: H * 2, height: H, borderRadius: 14,
          backgroundColor: (accent ? colors.secondary : colors.primary) + '1f', borderWidth: 1, borderColor: (accent ? colors.secondary : colors.primary) + '55' }} />
        <Animated.ScrollView
          ref={list}
          showsVerticalScrollIndicator={false}
          snapToInterval={H}
          decelerationRate="fast"
          nestedScrollEnabled
          scrollEventThrottle={16}
          onScroll={onScroll}
          onMomentumScrollEnd={settle}
          onScrollEndDrag={(e) => { if (Math.abs((e.nativeEvent as any).velocity?.y ?? 0) < 0.05) settle(e); }}
          onLayout={() => { if (!inited.current) { inited.current = true; list.current?.scrollTo({ y: initial * H, animated: false }); } }}
          contentContainerStyle={{ paddingVertical: H * 2 }}
        >
          {data.map((item, index) => <WheelItem key={index} item={item} index={index} y={y} text={format(item)} color={accent ? colors.secondary : colors.text} />)}
        </Animated.ScrollView>
      </View>
      {label ? <Txt w="semibold" s={10} c={colors.textDim} style={{ textTransform: 'uppercase', marginTop: 2 }}>{label}</Txt> : null}
    </View>
  );
}
