import { NavigatorScreenParams } from '@react-navigation/native';
import { Alarm } from '../types/alarm';

export type BottomTabParamList = {
  HomeTab: undefined;
  WorldClockTab: undefined;
  StopwatchTab: undefined;
  TimerTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  AddEditAlarm: { alarmId?: string } | undefined;
  AlarmRing: { alarmId: string; preview?: boolean; previewAlarm?: Alarm };
  BedtimeRoutine: undefined;
  AlarmHistory: undefined;
};
