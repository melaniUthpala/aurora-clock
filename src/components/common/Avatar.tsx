import React from 'react';
import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Txt from './Txt';
import { useTheme } from '../../context/ThemeContext';

export default function Avatar({ size = 32, ring = true }: { size?: number; ring?: boolean }) {
  const { colors, settings, avatar } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: ring ? 2 : 0, borderColor: colors.primary + '66', overflow: 'hidden' }}>
      {avatar ? <Image source={{ uri: avatar }} style={{ width: '100%', height: '100%' }} /> : (
        <LinearGradient colors={[colors.primary, colors.secondary]} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt w="bold" s={size * 0.42} c="#fff">{(settings.name || 'A').slice(0, 1).toUpperCase()}</Txt>
        </LinearGradient>
      )}
    </View>
  );
}
