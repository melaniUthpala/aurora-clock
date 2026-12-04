import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Keyboard, LayoutChangeEvent, PanResponder, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Accelerometer } from 'expo-sensors';
import Txt from '../common/Txt';
import { useTheme } from '../../context/ThemeContext';
import { useHaptics } from '../../hooks/useHaptics';
import Press3D from '../common/Press3D';
import Button from '../common/Button';
import { neutral, shade } from '../../utils/color';
import { Challenge } from '../../types/alarm';

type P = { onSolved: () => void };

export function ChallengePanel({ type, onSolved }: { type: Challenge } & P) {
  switch (type) {
    case 'math': return <MathChallenge onSolved={onSolved} />;
    case 'shake': return <ShakeChallenge onSolved={onSolved} />;
    case 'orb': return <OrbChallenge onSolved={onSolved} />;
    default: return <SlideChallenge onSolved={onSolved} />;
  }
}

function Header({ icon, title, sub, right }: { icon: any; title: string; sub: string; right?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: colors.primary + '33', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={14} color={colors.primary} />
        </View>
        <View><Txt w="bold" s={12}>{title}</Txt><Txt s={10} c={colors.textMuted}>{sub}</Txt></View>
      </View>
      {right ? <Txt w="semibold" s={10} c={colors.secondary}>{right}</Txt> : null}
    </View>
  );
}

// ───────────── Math ─────────────
function makeProblem() {
  const r = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
  const t = r(0, 2);
  if (t === 0) { const a = r(23, 79), b = r(17, 59); return { q: `${a} + ${b}`, a: a + b }; }
  if (t === 1) { const a = r(61, 99), b = r(18, 49); return { q: `${a} − ${b}`, a: a - b }; }
  const a = r(6, 9), b = r(6, 9); return { q: `${a} × ${b}`, a: a * b };
}

// One equation, answered with the phone's own number keyboard. Correct answer = alarm stops immediately.
export function MathChallenge({ onSolved }: P) {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const problem = useMemo(() => makeProblem(), []);
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(false);
  const ref = useRef<TextInput>(null);
  useEffect(() => { const t = setTimeout(() => ref.current?.focus(), 450); return () => clearTimeout(t); }, []);

  const submit = () => {
    if (input.trim() === '') return;
    if (parseInt(input, 10) === problem.a) { haptics.success(); Keyboard.dismiss(); onSolved(); }
    else { haptics.error(); setWrong(true); setInput(''); setTimeout(() => { setWrong(false); ref.current?.focus(); }, 800); }
  };
  return (
    <View style={{ gap: 10 }}>
      <Header icon="calculator-outline" title="Solve to turn off" sub="Type the answer" right="1 equation" />
      <View style={{ alignItems: 'center', paddingVertical: 12, borderRadius: 16, backgroundColor: colors.bg + 'cc', borderWidth: 1, borderColor: colors.border }}>
        <Txt mono w="bold" s={34} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{problem.q} = ?</Txt>
      </View>
      <TextInput ref={ref} value={input} onChangeText={(v) => setInput(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" maxLength={4}
        onSubmitEditing={submit} returnKeyType="done" blurOnSubmit={false} placeholder={wrong ? 'Try again' : 'Your answer'} placeholderTextColor={wrong ? colors.accent : colors.textDim}
        style={{ height: 56, borderRadius: 16, textAlign: 'center', fontSize: 28, color: wrong ? colors.accent : colors.secondary, backgroundColor: colors.bg + 'cc',
          borderWidth: 2, borderColor: wrong ? colors.accent : colors.secondary + '88' }} />
      <Button title="Check answer" icon="checkmark-circle" variant="gradient" onPress={submit} disabled={input === ''} />
    </View>
  );
}

// ───────────── Shake ─────────────
export function ShakeChallenge({ onSolved }: P) {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const TARGET = 20;
  const [count, setCount] = useState(0);
  const last = useRef(0);
  const done = useRef(false);

  const add = () => setCount((c) => { const n = c + 1; if (n >= TARGET && !done.current) { done.current = true; setTimeout(onSolved, 150); } return Math.min(n, TARGET); });
  useEffect(() => {
    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const g = Math.sqrt(x * x + y * y + z * z);
      const t = Date.now();
      if (g > 2.0 && t - last.current > 250) { last.current = t; haptics.tap(); add(); }
    });
    return () => sub.remove();
  }, []);
  return (
    <View>
      <Header icon="phone-portrait-outline" title="Shake to Dismiss" sub="Shake your phone hard" right={`${count}/${TARGET}`} />
      <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.surface, overflow: 'hidden' }}>
        <View style={{ width: `${(count / TARGET) * 100}%`, height: '100%', backgroundColor: colors.secondary, borderRadius: 5 }} />
      </View>
      <Txt s={11} c={colors.textMuted} style={{ marginTop: 10, textAlign: 'center' }}>Keep shaking until the bar is full</Txt>
    </View>
  );
}

// ───────────── Orb ─────────────
export function OrbChallenge({ onSolved }: P) {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const TARGET = 8;
  const [count, setCount] = useState(0);
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [box, setBox] = useState({ w: 280, h: 170 });
  const size = 56;
  const tap = () => {
    haptics.tap();
    const n = count + 1;
    setCount(n);
    if (n >= TARGET) { haptics.success(); onSolved(); return; }
    setPos({ x: Math.random(), y: Math.random() });
  };
  return (
    <View>
      <Header icon="finger-print-outline" title="Catch the Orb" sub="Tap it every time it moves" right={`${count}/${TARGET}`} />
      <View onLayout={(e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        style={{ height: 170, borderRadius: 16, backgroundColor: colors.bg + 'cc', borderWidth: 1, borderColor: colors.border }}>
        <Pressable onPress={tap} style={{ position: 'absolute', left: pos.x * (box.w - size), top: pos.y * (box.h - size), width: size, height: size, borderRadius: size / 2,
          backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.secondary, shadowOpacity: 0.9, shadowRadius: 16, elevation: 10,
          borderWidth: 3, borderColor: colors.secondary }}>
          <Ionicons name="sparkles" size={22} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

// ───────────── Slide ─────────────
export function SlideChallenge({ onSolved }: P) {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const x = useRef(new Animated.Value(0)).current;
  const maxX = useRef(200);
  const onLayout = (e: LayoutChangeEvent) => { maxX.current = e.nativeEvent.layout.width - 56 - 12; };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, g) => x.setValue(Math.max(0, Math.min(maxX.current, g.dx))),
    onPanResponderRelease: (_, g) => {
      if (g.dx >= maxX.current * 0.85) { haptics.success(); Animated.timing(x, { toValue: maxX.current, duration: 80, useNativeDriver: false }).start(onSolved); }
      else Animated.spring(x, { toValue: 0, useNativeDriver: false }).start();
    },
  }), []);
  return (
    <View>
      <Header icon="arrow-forward-circle-outline" title="Glide to Wake" sub="Drag the orb to the end" />
      <View onLayout={onLayout} style={{ height: 56 + 12, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', padding: 6 }}>
        <Txt w="semibold" s={11} c={colors.textMuted} style={{ position: 'absolute', alignSelf: 'center', letterSpacing: 2 }}>SLIDE TO WAKE UP  ››</Txt>
        <Animated.View {...pan.panHandlers} style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }],
          shadowColor: colors.secondary, shadowOpacity: 0.6, shadowRadius: 10, elevation: 6 }}>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </Animated.View>
      </View>
    </View>
  );
}
