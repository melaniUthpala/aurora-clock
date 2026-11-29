import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, Share, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import ScreenContainer from '../components/common/ScreenContainer';
import BrandHeader from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import Chips from '../components/common/Chips';
import Button from '../components/common/Button';
import AuroraSwitch from '../components/common/Switch';
import Avatar from '../components/common/Avatar';
import Txt from '../components/common/Txt';
import { useTheme } from '../context/ThemeContext';
import { SOUND_LIST, soundName } from '../constants/sounds';
import { previewSound } from '../services/AudioService';
import { ensurePermission, getPermission } from '../services/NotificationService';
import { exportAll } from '../services/StorageService';
import { scheduleTest } from '../services/AlarmManager';
import { useHaptics } from '../hooks/useHaptics';

function Section({ icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 }}>
        <Ionicons name={icon} size={13} color={colors.secondary} />
        <Txt w="bold" s={11} c={colors.textMuted} style={{ letterSpacing: 1 }}>{title}</Txt>
      </View>
      <GlassCard padding={16} style={{ gap: 14 }}>{children}</GlassCard>
    </View>
  );
}
function ToggleRow({ title, sub, value, onChange, color }: { title: string; sub: string; value: boolean; onChange: (v: boolean) => void; color?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <View style={{ flex: 1 }}><Txt w="semibold" s={12}>{title}</Txt><Txt s={10} c={colors.textMuted}>{sub}</Txt></View>
      <AuroraSwitch value={value} onValueChange={onChange} color={color} />
    </View>
  );
}
const Divider = () => { const { colors } = useTheme(); return <View style={{ height: 1, backgroundColor: colors.border }} />; };

export default function SettingsScreen() {
  const { colors, settings, update, avatar, setAvatar } = useTheme();
  const haptics = useHaptics();
  const [editing, setEditing] = useState(false);
  const [perm, setPerm] = useState<boolean | null>(null);
  useEffect(() => { getPermission().then(setPerm); }, []);
  const inGo = Constants.appOwnership === 'expo';
  const next = () => { const i = SOUND_LIST.findIndex((s) => s.id === settings.defaultSound); const n = SOUND_LIST[(i + 1) % SOUND_LIST.length].id; update({ defaultSound: n }); previewSound(n); };
  const pickPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
      if (res.canceled || !res.assets?.[0]) return;
      let uri = res.assets[0].uri;
      try { const dest = new File(Paths.document, `avatar-${Date.now()}.jpg`); new File(uri).copy(dest); uri = dest.uri; } catch {}
      setAvatar(uri);
    } catch (e) { Alert.alert('Could not open your gallery', String(e)); }
  };
  const avatarMenu = () => Alert.alert('Profile photo', undefined, [
    { text: 'Choose from gallery', onPress: pickPhoto },
    ...(avatar ? [{ text: 'Remove photo', style: 'destructive' as const, onPress: () => setAvatar(null) }] : []),
    { text: 'Cancel', style: 'cancel' as const },
  ]);
  const testNotif = async () => {
    if (!(await ensurePermission())) { Alert.alert('Notifications are off', 'Allow notifications for Expo Go first.'); Linking.openSettings(); return; }
    await scheduleTest(10);
    Alert.alert('Test scheduled', 'In 10 seconds a notification will arrive. Lock your phone now to check the lock screen.');
  };
  const backup = async () => { try { await Share.share({ message: await exportAll(), title: 'Aurora backup' }); } catch {} };

  return (
    <ScreenContainer tabBar header={<BrandHeader icon="options" />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View><Txt w="bold" s={22}>Settings</Txt><Txt s={11} c={colors.textMuted}>Atmosphere, sounds &amp; engine</Txt></View>
        <GlassPill dot label="AURORA" color={colors.secondary} size={10} />
      </View>

      <GlassCard padding={16} radius={24} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={avatarMenu}>
          <Avatar size={64} />
          <View style={{ position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.bg }}>
            <Ionicons name="camera" size={12} color={colors.onSecondary} />
          </View>
        </Pressable>
        <View style={{ flex: 1 }}>
          {editing
            ? <TextInput value={settings.name} onChangeText={(name) => update({ name })} autoFocus maxLength={24} onBlur={() => setEditing(false)} onSubmitEditing={() => setEditing(false)}
                style={{ color: colors.text, fontSize: 16, borderBottomWidth: 1, borderBottomColor: colors.secondary, paddingVertical: 2 }} />
            : <Txt w="bold" s={16}>{settings.name || 'Your name'}</Txt>}
          <Pressable onPress={() => setEditing((e) => !e)} style={{ marginTop: 4 }}>
            <Txt w="semibold" s={11} c={colors.secondary}>{editing ? 'Done' : 'Edit name'} →</Txt>
          </Pressable>
        </View>
      </GlassCard>

      <Section icon="color-palette-outline" title="ATMOSPHERE & THEME">
        <View style={{ gap: 8 }}>
          <Txt w="semibold" s={10} c={colors.textMuted}>Theme mode</Txt>
          <Chips flex value={settings.theme} onChange={(theme) => update({ theme })} options={[{ label: '🌙 Aurora Night', value: 'night' }, { label: '☀️ Aurora Dawn', value: 'dawn' }]} />
        </View>
        <Divider />
        <ToggleRow title="24-Hour Format" sub="Applies to every screen" value={settings.use24h} onChange={(use24h) => update({ use24h })} />
        <Divider />
        <ToggleRow title="Glass Blur" sub="Real blur behind cards (iOS)" value={settings.glassBlur} onChange={(glassBlur) => update({ glassBlur })} color={colors.primary} />
        <Divider />
        <ToggleRow title="Aurora Stars" sub="Subtle star field in Night mode" value={settings.particles} onChange={(particles) => update({ particles })} />
      </Section>

      <Section icon="volume-high-outline" title="SOUNDSCAPES & HAPTICS">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View><Txt w="semibold" s={12}>Default alarm tone</Txt><Txt w="medium" s={11} c={colors.secondary}>♪ {soundName(settings.defaultSound)}</Txt></View>
          <Button title="Next" icon="play-skip-forward" size="sm" onPress={next} />
        </View>
        <Divider />
        <View style={{ gap: 8 }}>
          <Txt w="semibold" s={12}>Gradual volume ramp</Txt>
          <Chips small scroll value={settings.rampSeconds} onChange={(rampSeconds) => update({ rampSeconds })} options={[{ label: 'Off', value: 0 }, { label: '10s Gentle', value: 10 }, { label: '30s', value: 30 }, { label: '60s', value: 60 }, { label: '120s Extended', value: 120 }]} />
          <Txt s={10} c={colors.textDim}>Used as the default for new alarms.</Txt>
        </View>
        <Divider />
        <View style={{ gap: 8 }}>
          <Txt w="semibold" s={12}>Haptic pulse mode</Txt>
          <Chips flex value={settings.haptic} onChange={(haptic) => { update({ haptic }); haptics.startRing(haptic); setTimeout(haptics.stop, 2200); }}
            options={[{ label: 'Strong Rhythm', value: 'strong' }, { label: 'Heartbeat Sync', value: 'heartbeat' }]} />
        </View>
      </Section>

      <Section icon="shield-checkmark-outline" title="SYSTEM & ENGINE HEALTH">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}><Txt w="semibold" s={12}>Notifications</Txt><Txt s={10} c={colors.textMuted}>Needed so alarms can ring when the app is closed</Txt></View>
          {perm ? <GlassPill label="Granted ✓" color={colors.secondary} size={10} />
            : <Button title="Allow" size="sm" variant="gradient" onPress={async () => { const ok = await ensurePermission(); setPerm(ok); if (!ok) Linking.openSettings(); }} />}
        </View>
        <Divider />
        <View style={{ gap: 4 }}>
          <Txt w="semibold" s={12}>Exact alarms &amp; lock-screen takeover</Txt>
          <Txt s={10} c={colors.textMuted} style={{ lineHeight: 15 }}>
            {inGo ? 'Running in Expo Go: alarms use scheduled notifications plus the in-app ring screen. Full-screen lock-screen alarms need a development build.'
              : 'Running as a standalone/development build.'}
          </Txt>
        </View>
        <Divider />
        <View style={{ gap: 4 }}>
          <Txt w="semibold" s={12}>For reliable alarms (Android)</Txt>
          <Txt s={10} c={colors.textMuted} style={{ lineHeight: 15 }}>Phone Settings → Apps → Expo Go → turn on “Alarms &amp; reminders”, set Battery to “Unrestricted”, and allow Notifications.</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Phone settings" icon="settings-outline" size="sm" onPress={() => Linking.openSettings()} style={{ flex: 1 }} />
          <Button title="Test in 10s" icon="notifications-outline" size="sm" variant="gradient" onPress={testNotif} style={{ flex: 1 }} />
        </View>
      </Section>

      <Section icon="save-outline" title="DATA">
        <Txt s={11} c={colors.textMuted} style={{ lineHeight: 16 }}>Alarms, history and settings are stored on this device only.</Txt>
        <Button title="Back up data (share JSON)" icon="share-outline" onPress={backup} />
      </Section>

      <View style={{ alignItems: 'center', gap: 4, paddingTop: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Ionicons name="snow-outline" size={13} color={colors.secondary} /><Txt w="bold" s={12} style={{ letterSpacing: 3 }}>AURORA CLOCK</Txt></View>
        <Txt mono s={10} c={colors.textDim}>v1.0.0 • Expo SDK 58</Txt>
        <Txt s={10} c={colors.textMuted}>Crafted with ♡ for peaceful mornings</Txt>
      </View>
    </ScreenContainer>
  );
}
