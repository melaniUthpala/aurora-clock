import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../components/common/ScreenContainer';
import BrandHeader from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import GlassPill from '../components/common/GlassPill';
import Chips from '../components/common/Chips';
import Txt from '../components/common/Txt';
import CityCard from '../components/worldclock/CityCard';
import AddCityModal from '../components/worldclock/AddCityModal';
import { useTheme } from '../context/ThemeContext';
import { useNow } from '../hooks/useNow';
import { CITIES, REGIONS, findCity } from '../constants/cities';
import { dayPeriod, formatInTz, tzParts, utcLabel } from '../utils/timezone';
import { sunTimes } from '../utils/solar';
import { MONTH_SHORT } from '../utils/timeFormatter';

export default function WorldClockScreen() {
  const { colors, settings, update } = useTheme();
  const now = new Date(useNow(1000));
  const [q, setQ] = useState('');
  const [region, setRegion] = useState<string>('all');
  const [analog, setAnalog] = useState(false);
  const [adding, setAdding] = useState(false);

  const home = findCity(settings.homeCity);
  const hp = tzParts(now, home.tz);
  const sun = sunTimes(hp.y, hp.m, hp.d, home.lat, home.lng);
  const fmt = (d: Date) => { const f = formatInTz(d, home.tz, settings.use24h); return `${f.time}${f.suffix ? ' ' + f.suffix : ''}`; };
  const { time, suffix } = formatInTz(now, home.tz, settings.use24h);
  const period = dayPeriod(hp.h);

  const cities = settings.cities.map(findCity);
  const shown = cities.filter((c) => (region === 'all' || c.region === region) && (c.name + c.country).toLowerCase().includes(q.toLowerCase()));

  const menu = (name: string) => Alert.alert(name, undefined, [
    { text: 'Set as home base', onPress: () => update({ homeCity: name, cities: [...settings.cities.filter((n) => n !== name), settings.homeCity] }) },
    { text: 'Remove', style: 'destructive', onPress: () => update({ cities: settings.cities.filter((n) => n !== name) }) },
    { text: 'Cancel', style: 'cancel' },
  ]);

  return (
    <ScreenContainer tabBar header={<BrandHeader icon="globe" />}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.border }}>
          <Ionicons name="search" size={15} color={colors.textMuted} />
          <TextInput value={q} onChangeText={setQ} placeholder={`Search your ${cities.length} cities`} placeholderTextColor={colors.textDim} style={{ flex: 1, color: colors.text, paddingVertical: 12, fontSize: 13 }} />
        </View>
        <Pressable onPress={() => setAdding(true)}>
          <LinearGradient colors={[colors.secondary, colors.primary]} style={{ width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>

      <Chips scroll small value={region} onChange={setRegion} options={[{ label: `All (${cities.length})`, value: 'all' }, ...REGIONS.map((r) => ({ label: r, value: r }))]} />

      <GlassCard padding={20} radius={26} border={colors.secondary + '55'}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <GlassPill dot label="HOME BASE" color={colors.secondary} size={9} />
          <Txt mono w="bold" s={11} c={colors.secondary}>{utcLabel(now, home.tz)}</Txt>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginVertical: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt w="bold" s={24}>{home.name}</Txt>
            <Txt s={12} c={colors.textMuted}>{home.flag} {home.country} • Today, {MONTH_SHORT[hp.m - 1]} {hp.d}</Txt>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt w="light" s={38}>{time}</Txt>
            <Txt w="semibold" s={10} c={colors.secondary} style={{ letterSpacing: 1 }}>{suffix} • {period.label}</Txt>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
          {[['SUNRISE', 'sunny', sun.sunrise, colors.secondary], ['NOON', 'sunny-outline', sun.solarNoon, colors.amber], ['SUNSET', 'moon', sun.sunset, colors.primary]].map(([l, i, d, c]: any) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Ionicons name={i} size={10} color={c} /><Txt s={9} c={colors.textMuted}>{l}</Txt></View>
              <Txt mono w="bold" s={11} style={{ marginTop: 2 }}>{fmt(d)}</Txt>
            </View>
          ))}
        </View>
      </GlassCard>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ionicons name="earth" size={15} color={colors.secondary} /><Txt w="bold" s={14}>Global Chronometers</Txt></View>
        <Chips flex options={[{ label: '🔢  Digital', value: 0 }, { label: '🕒  Analog', value: 1 }]} value={analog ? 1 : 0} onChange={(v) => setAnalog(v === 1)} />
      </View>

      <View style={{ gap: 12 }}>
        {shown.length === 0
          ? <Txt s={12} c={colors.textDim} style={{ textAlign: 'center', paddingVertical: 20 }}>{cities.length ? 'No cities match.' : 'Tap + to add a city.'}</Txt>
          : shown.map((c) => <CityCard key={c.name} city={c} now={now} homeTz={home.tz} analog={analog} onMenu={() => menu(c.name)} />)}
        {shown.length > 0 ? <Txt s={10} c={colors.textDim} style={{ textAlign: 'center' }}>Long-press a city to set it as home or remove it</Txt> : null}
      </View>

      <AddCityModal visible={adding} onClose={() => setAdding(false)} exclude={[...settings.cities, settings.homeCity]} onAdd={(n) => update({ cities: [...settings.cities, n] })} />
    </ScreenContainer>
  );
}
