import React, { useEffect } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Sora_300Light, Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AlarmProvider, useAlarms } from './src/context/AlarmContext';
import { TimerProvider } from './src/context/TimerContext';
import { StopwatchProvider } from './src/context/StopwatchContext';
import AppNavigator from './src/navigation/AppNavigator';
import NotificationRouter from './src/navigation/NotificationRouter';
import { navigationRef } from './src/navigation/navigationRef';
import TimerFinishedOverlay from './src/components/timer/TimerFinishedOverlay';
import { setupNotifications } from './src/services/NotificationService';
import { configureAudio } from './src/services/AudioService';

function Root() {
  const { colors, ready } = useTheme();
  const { ready: alarmsReady } = useAlarms();
  useEffect(() => { setupNotifications(); configureAudio(); }, []);
  if (!ready || !alarmsReady) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const navTheme = { ...DefaultTheme, dark: colors.mode === 'night', colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, border: colors.border, primary: colors.secondary } };
  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <StatusBar style={colors.mode === 'night' ? 'light' : 'dark'} />
      <AppNavigator />
      <NotificationRouter />
      <TimerFinishedOverlay />
    </NavigationContainer>
  );
}

export default function App() {
  const [loaded] = useFonts({ Sora_300Light, Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: '#0b0d1b' }} />;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AlarmProvider>
          <TimerProvider>
            <StopwatchProvider>
              <Root />
            </StopwatchProvider>
          </TimerProvider>
        </AlarmProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
