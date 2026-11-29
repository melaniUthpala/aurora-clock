import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Press3D from '../components/common/Press3D';
import { useAlarms } from '../context/AlarmContext';
import { useTheme } from '../context/ThemeContext';
import { formatCountdown, formatHMString, nextOccurrence } from '../utils/timeFormatter';

const { width } = Dimensions.get('window');
const logo = require('../../assets/aurora-logo.png');

export default function SplashScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Splash'>) {
  const { alarms } = useAlarms();
  const { settings } = useTheme();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);
  const done = useRef(false);

  const next = alarms.filter((a) => a.enabled).map((a) => ({ a, at: nextOccurrence(a) })).filter((x) => x.at)
    .sort((x, y) => x.at!.getTime() - y.at!.getTime())[0];

  const go = () => { if (done.current) return; done.current = true; navigation.replace('MainTabs'); };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
    ]).start();
    Animated.timing(progress, { toValue: 1, duration: 2300, useNativeDriver: false }).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: true }),
    ])).start();
    const id = progress.addListener(({ value }) => setPct(Math.round(value * 100)));
    const timer = setTimeout(go, 2800);
    return () => { clearTimeout(timer); progress.removeListener(id); };
  }, []);

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0d1b" />
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <View style={styles.badge}><View style={styles.dot} /><Text style={styles.badgeText}>AURORA SYNC</Text></View>
          <View style={styles.badge}>
            <Text style={{ fontSize: 10, marginRight: 6 }}>🌙</Text>
            <Text style={styles.badgeText}>{next ? `${formatCountdown(next.at!.getTime() - Date.now())} to alarm` : 'No alarm set'}</Text>
          </View>
        </View>

        <Animated.View style={[styles.center, { opacity: fade, transform: [{ scale }] }]}>
          <Animated.View style={[styles.logoGlow, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.04] }) }] }]}>
            <View style={styles.logoCard}><Image source={logo} style={styles.logo} resizeMode="cover" /></View>
          </Animated.View>
          <Text style={styles.title}>AURORA</Text>
          <Text style={styles.subtitle}>Circadian & Intelligent Wake</Text>
          <Text style={styles.desc}>Gentle sounds, smart challenges and sleep-cycle planning for peaceful mornings.</Text>
          <View style={styles.capsule}>
            <View style={styles.sparkle}><Text style={{ fontSize: 14 }}>✨</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.capTitle}>{next ? `Hello ${settings.name}` : 'Welcome'}</Text>
              <Text style={styles.capSub}>{next ? `Next wake-up at ${formatHMString(next.a.hour, next.a.minute, settings.use24h)} • ${next.a.label}` : 'Create your first alarm to get started'}</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.bottom}>
          <View style={styles.progRow}>
            <Text style={styles.progLabel}>⟳ Calibrating light matrix...</Text>
            <Text style={styles.progPct}>{pct}%</Text>
          </View>
          <View style={styles.track}><Animated.View style={[styles.fill, { width: barWidth }]} /></View>
          <Press3D onPress={go} gradient={['#8b5cf6', '#38bdf8']} edge="#3b2a8f" radius={27} depth={5} style={{ width: '100%' }}>
            <View style={styles.btn}><Text style={styles.btnText}>Enter Sanctuary  ➔</Text></View>
          </Press3D>
          <Text style={styles.engine}>V1.0.0 • POLAR ENGINE ACTIVE</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0d1b' },
  glowTop: { position: 'absolute', top: -80, alignSelf: 'center', width: width * 0.9, height: width * 0.9, borderRadius: width * 0.45, backgroundColor: 'rgba(139,92,246,0.16)' },
  glowBottom: { position: 'absolute', bottom: -60, alignSelf: 'center', width: width * 0.8, height: width * 0.8, borderRadius: width * 0.4, backgroundColor: 'rgba(56,189,248,0.12)' },
  safe: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(25,27,41,0.7)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#38bdf8', marginRight: 6 },
  badgeText: { color: '#94a3b8', fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
  center: { alignItems: 'center' },
  logoGlow: { padding: 6, borderRadius: 38, backgroundColor: 'rgba(139,92,246,0.18)', shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.45, shadowRadius: 24, elevation: 12 },
  logoCard: { width: 170, height: 170, borderRadius: 34, backgroundColor: '#101221', borderColor: 'rgba(255,255,255,0.12)', borderWidth: 1, overflow: 'hidden' },
  logo: { width: '100%', height: '100%' },
  title: { marginTop: 24, fontSize: 32, fontWeight: '800', color: '#38bdf8', letterSpacing: 8 },
  subtitle: { marginTop: 6, fontSize: 18, fontWeight: '600', color: '#f8fafc', textAlign: 'center' },
  desc: { marginTop: 8, fontSize: 13, color: '#94a3b8', textAlign: 'center', lineHeight: 19, paddingHorizontal: 10 },
  capsule: { marginTop: 22, width: '100%', flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(25,27,41,0.75)', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderRadius: 18, padding: 12 },
  sparkle: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.12)', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  capTitle: { color: '#f1f5f9', fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
  capSub: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
  bottom: { width: '100%', alignItems: 'center', marginBottom: 8 },
  progRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '500' },
  progPct: { color: '#38bdf8', fontSize: 12, fontWeight: '700' },
  track: { width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden', marginBottom: 20 },
  fill: { height: '100%', backgroundColor: '#8b5cf6', borderRadius: 3 },
  btn: { height: 54, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  engine: { marginTop: 14, color: '#475569', fontSize: 10, fontWeight: '600', letterSpacing: 1.5 },
});
