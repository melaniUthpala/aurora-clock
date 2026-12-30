# Aurora Clock (Expo SDK 58)

Alarm • World clock • Stopwatch • Timer • Bedtime planner • History • Settings (Night/Dawn theme).

## Expo Build

[View Aurora Clock Expo Build](https://expo.dev/accounts/auto-electricals-team/projects/aurora-alarm-app/builds/b0e63cf6-c2fe-4977-a0fc-a91e533cbc1c)

## Run in Expo Go (SDK 58)

```bash
npx create-expo-app@latest aurora-clock --template blank-typescript
cd aurora-clock
# copy from this zip into the project, replacing existing files:
#   App.tsx, app.json, src/, assets/sounds/
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
  react-native-screens react-native-safe-area-context react-native-svg \
  expo-linear-gradient expo-blur expo-audio expo-notifications expo-haptics expo-sensors \
  expo-keep-awake expo-constants expo-font expo-status-bar @expo/vector-icons \
  @react-native-async-storage/async-storage @expo-google-fonts/sora
npx expo start -c
```
Scan the QR code with Expo Go. Allow notifications when asked.

## Expo Go limits
* Alarms ring full-screen (sound, vibration, challenge) while the app is open; when closed, a scheduled notification fires and tapping it opens the ring screen.
* Lock-screen full-screen takeover and exact-alarm guarantees need a development build (`npx expo run:android`) plus a native alarm module.
