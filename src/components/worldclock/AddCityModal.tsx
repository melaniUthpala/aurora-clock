import React, { useState } from 'react';
import { FlatList, Modal, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Txt from '../common/Txt';
import { useTheme } from '../../context/ThemeContext';
import { CITIES, REGIONS } from '../../constants/cities';
import Chips from '../common/Chips';

type Props = { visible: boolean; exclude: string[]; onClose: () => void; onAdd: (name: string) => void };

export default function AddCityModal({ visible, exclude, onClose, onAdd }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<string>('all');
  const list = CITIES.filter((c) => !exclude.includes(c.name) && (region === 'all' || c.region === region) && (c.name + ' ' + c.country).toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: Math.max(insets.top, 16), paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <Txt w="bold" s={18}>Add a city</Txt>
          <Pressable onPress={onClose} hitSlop={10}><Ionicons name="close" size={22} color={colors.textMuted} /></Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 14, paddingHorizontal: 14, marginBottom: 12 }}>
          <Ionicons name="search" size={16} color={colors.textMuted} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search city or country (e.g. Kuwait)" placeholderTextColor={colors.textDim}
            style={{ flex: 1, color: colors.text, paddingVertical: 12, fontSize: 14 }} />
        </View>
        <View style={{ marginBottom: 10 }}><Chips scroll small value={region} onChange={setRegion} options={[{ label: `All (${CITIES.length})`, value: 'all' }, ...REGIONS.map((r) => ({ label: r, value: r }))]} /></View>
        <FlatList data={list} keyExtractor={(c) => c.name} keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Txt c={colors.textMuted} style={{ textAlign: 'center', marginTop: 30 }}>No cities found</Txt>}
          renderItem={({ item }) => (
            <Pressable onPress={() => { onAdd(item.name); onClose(); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <Txt s={22}>{item.flag}</Txt>
              <View style={{ flex: 1 }}><Txt w="semibold" s={14}>{item.name}</Txt><Txt s={11} c={colors.textMuted}>{item.country} • {item.tz}</Txt></View>
              <Ionicons name="add-circle-outline" size={22} color={colors.secondary} />
            </Pressable>
          )} />
      </View>
    </Modal>
  );
}
