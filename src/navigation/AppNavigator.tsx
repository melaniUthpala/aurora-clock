import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import SplashScreen from '../screens/SplashScreen';
import AddEditAlarmScreen from '../screens/AddEditAlarmScreen';
import AlarmRingScreen from '../screens/AlarmRingScreen';
import BedtimeScreen from '../screens/BedtimeScreen';
import AlarmHistoryScreen from '../screens/AlarmHistoryScreen';
import { RootStackParamList } from './types';
import { useTheme } from '../context/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="AddEditAlarm" component={AddEditAlarmScreen} options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="AlarmRing" component={AlarmRingScreen} options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="BedtimeRoutine" component={BedtimeScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="AlarmHistory" component={AlarmHistoryScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
}
