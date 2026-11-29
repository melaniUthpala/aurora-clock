import React, { useCallback, useRef } from 'react';
import { Animated, ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CosmicBackground from './CosmicBackground';
import { useTheme } from '../../context/ThemeContext';
import { TAB_BAR_HEIGHT } from '../../constants/layout';

type Props = { children: React.ReactNode; header?: React.ReactNode; tabBar?: boolean; scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; footer?: React.ReactNode };

export default function ScreenContainer({ children, header, tabBar = false, scroll = true, contentStyle, footer }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const bottom = (tabBar ? TAB_BAR_HEIGHT + insets.bottom : insets.bottom) + 28;
  const a = useRef(new Animated.Value(0)).current;
  // Slide + fade the content in every time the screen comes into focus.
  useFocusEffect(useCallback(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 320, useNativeDriver: true }).start();
  }, []));
  const anim = { flex: 1, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] };
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <CosmicBackground />
      <View style={{ paddingTop: insets.top, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.mode === 'night' ? 'rgba(11,13,27,0.6)' : 'rgba(247,242,251,0.7)' }}>{header}</View>
      <Animated.View style={anim}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
            contentContainerStyle={[{ padding: 20, paddingBottom: bottom, gap: 16 }, contentStyle]}>
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1, padding: 20, paddingBottom: bottom, gap: 16 }, contentStyle]}>{children}</View>
        )}
      </Animated.View>
      {footer}
    </View>
  );
}
