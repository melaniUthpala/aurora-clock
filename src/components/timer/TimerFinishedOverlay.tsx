import React from 'react';
import { Modal, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Txt from '../common/Txt';
import Button from '../common/Button';
import GlassCard from '../common/GlassCard';
import { useTimer } from '../../context/TimerContext';
import { useTheme } from '../../context/ThemeContext';

// Shown above every screen when a timer ends while the app is open.
export default function TimerFinishedOverlay() {
  const { status, label, totalMs, dismissFinished } = useTimer();
  const { colors } = useTheme();
  return (
    <Modal visible={status === 'finished'} transparent animationType="fade" onRequestClose={dismissFinished}>
      <View style={{ flex: 1, backgroundColor: 'rgba(5,6,15,0.85)', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <GlassCard padding={28} radius={28} style={{ alignItems: 'center', width: '100%', gap: 10 }} strong>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.secondary + '26', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="alarm" size={34} color={colors.secondary} />
          </View>
          <Txt w="bold" s={22}>Time's up!</Txt>
          <Txt s={13} c={colors.textMuted}>{label} • {Math.round(totalMs / 60000)} min</Txt>
          <Button title="Stop" icon="stop-circle-outline" variant="gradient" onPress={dismissFinished} style={{ alignSelf: 'stretch', marginTop: 12 }} />
        </GlassCard>
      </View>
    </Modal>
  );
}
