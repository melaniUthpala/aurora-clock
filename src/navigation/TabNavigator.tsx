import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import WorldClockScreen from '../screens/WorldClockScreen';
import StopwatchScreen from '../screens/StopwatchScreen';
import TimerScreen from '../screens/TimerScreen';
import SettingsScreen from '../screens/SettingsScreen';
import BottomTabBar from '../components/navigation/BottomTabBar';
import { BottomTabParamList } from './types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

export default function TabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(p) => <BottomTabBar {...p} />}>
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: 'Alarm' }} />
      <Tab.Screen name="WorldClockTab" component={WorldClockScreen} options={{ tabBarLabel: 'World' }} />
      <Tab.Screen name="StopwatchTab" component={StopwatchScreen} options={{ tabBarLabel: 'Lap' }} />
      <Tab.Screen name="TimerTab" component={TimerScreen} options={{ tabBarLabel: 'Timer' }} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ tabBarLabel: 'Settings' }} />
    </Tab.Navigator>
  );
}
