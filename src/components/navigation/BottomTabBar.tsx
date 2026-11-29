import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Txt from '../common/Txt';
import { useTheme } from '../../context/ThemeContext';
import { TAB_BAR_HEIGHT } from '../../constants/layout';

const ICONS: Record<string, [string, string]> = {
  HomeTab: ['alarm-outline', 'alarm'],
  WorldClockTab: ['globe-outline', 'globe'],
  StopwatchTab: ['stopwatch-outline', 'stopwatch'],
  TimerTab: ['hourglass-outline', 'hourglass'],
  SettingsTab: ['options-outline', 'options'],
};

function TabItem({ focused, name, label, onPress }: { focused: boolean; name: string; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  const s = useRef(new Animated.Value(focused ? 1 : 0)).current;
  useEffect(() => { Animated.spring(s, { toValue: focused ? 1 : 0, friction: 5, tension: 160, useNativeDriver: true }).start(); }, [focused]);
  const color = focused ? colors.secondary : colors.textMuted;
  const [off, on] = ICONS[name] ?? ['ellipse-outline', 'ellipse'];
  return (
    <Pressable style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }} onPress={onPress}>
      <Animated.View style={{ width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
        backgroundColor: focused ? colors.secondary + '26' : 'transparent', borderWidth: 1, borderColor: focused ? colors.secondary + '55' : 'transparent',
        shadowColor: colors.secondary, shadowOpacity: focused ? 0.5 : 0, shadowRadius: 10, elevation: focused ? 4 : 0,
        transform: [{ scale: s.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] }) }, { translateY: s.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] }}>
        <Ionicons name={(focused ? on : off) as any} size={21} color={color} />
      </Animated.View>
      <Txt w={focused ? 'semibold' : 'medium'} s={10} c={color}>{label}</Txt>
    </Pressable>
  );
}

export default function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom,
      flexDirection: 'row', backgroundColor: colors.tabBar, borderTopWidth: 1, borderTopColor: colors.border }}>
      {state.routes.map((route, index) => (
        <TabItem key={route.key} focused={state.index === index} name={route.name}
          label={(descriptors[route.key].options.tabBarLabel as string) ?? route.name}
          onPress={() => {
            const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (state.index !== index && !e.defaultPrevented) { try { Haptics.selectionAsync(); } catch {} navigation.navigate(route.name as never); }
          }} />
      ))}
    </View>
  );
}
