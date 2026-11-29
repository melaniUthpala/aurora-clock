import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Txt from '../common/Txt';
import Button from '../common/Button';
import Press3D from '../common/Press3D';
import { useTheme } from '../../context/ThemeContext';
import { SOUND_LIST } from '../../constants/sounds';
import { SoundId } from '../../types/alarm';
import { neutral, shade } from '../../utils/color';

type Props = {
  visible: boolean; value: SoundId; customName?: string;
  onSelect: (id: SoundId) => void; onPickSong: () => void; onClose: () => void;
};

// Bottom sheet to choose the alarm sound. Tapping a row selects it and plays a short preview.
export default function SoundPickerModal({ visible, value, customName, onSelect, onPickSong, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const n = neutral(colors.surfaceHigh, colors.mode);
  const Row = ({ id, name, desc, icon }: { id: SoundId; name: string; desc: string; icon: string }) => {
    const on = value === id;
    return (
      <Press3D onPress={() => onSelect(id)} radius={14} depth={3} face={on ? colors.primary : n.face} edge={on ? shade(colors.primary, -0.5) : n.edge}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
          <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: on ? 'rgba(255,255,255,0.2)' : colors.secondary + '26', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icon as any} size={17} color={on ? '#fff' : colors.secondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt w="semibold" s={13} c={on ? '#fff' : colors.text} numberOfLines={1}>{name}</Txt>
            <Txt s={10} c={on ? '#e9ddff' : colors.textMuted} numberOfLines={1}>{desc}</Txt>
          </View>
          <Ionicons name={on ? 'checkmark-circle' : 'play-circle-outline'} size={22} color={on ? '#fff' : colors.textMuted} />
        </View>
      </Press3D>
    );
  };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5,6,15,0.7)' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={{ maxHeight: '78%', backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: colors.border, paddingTop: 10, paddingBottom: insets.bottom + 12 }}>
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.surfaceHighest, marginBottom: 12 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 }}>
            <Txt w="bold" s={18}>Choose alarm sound</Txt>
            <Button title="Done" size="sm" variant="gradient" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 10 }} showsVerticalScrollIndicator={false}>
            {customName ? <Row id="custom" name={customName} desc="Your own song" icon="musical-note" /> : null}
            {SOUND_LIST.map((s) => <Row key={s.id} id={s.id} name={s.name} desc={s.desc} icon={s.icon} />)}
            <Button title={customName ? 'Pick a different song from your phone' : 'Pick a song from your phone'} icon="folder-open-outline" onPress={onPickSong} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
