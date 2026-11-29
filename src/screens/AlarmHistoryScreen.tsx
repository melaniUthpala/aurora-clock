import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Share, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import ScreenContainer from '../components/common/ScreenContainer';
import { StackHeader } from '../components/common/Header';
import GlassCard from '../components/common/GlassCard';
import Chips from '../components/common/Chips';
import Button from '../components/common/Button';
import AuroraSwitch from '../components/common/Switch';
import Txt from '../components/common/Txt';
import { useAlarms } from '../context/AlarmContext';
import { useTheme } from '../context/ThemeContext';
import { HistoryEntry, Outcome } from '../types/history';
import { computeStats, computeStreak } from '../utils/stats';
import { dateKey, dayLabel, formatHMString, pad } from '../utils/timeFormatter';

type Filter = 'all' | 'dismissed' | 'snoozed' | 'missed';

export default function AlarmHistoryScreen() {
  const nav = useNavigation();
  const { colors, settings, update } = useTheme();
  const { history, clearHistory } = useAlarms();
  const [filter, setFilter] = useState<Filter>('all');
  const stats = computeStats(history);
  const streak = computeStreak(history);

  const filtered = history.filter((h) => filter === 'all' ? true : filter === 'missed' ? h.outcome === 'missed' || h.outcome === 'stopped' : h.outcome === filter);
  const groups = useMemo(() => {
    const m = new Map<string, HistoryEntry[]>();
    filtered.forEach((h) => { const k = dateKey(new Date(h.at)); m.set(k, [...(m.get(k) ?? []), h]); });
    return [...m.values()];
  }, [filtered]);

  const meta = (o: Outcome) => o === 'dismissed' ? { c: colors.secondary, t: 'Dismissed', i: 'checkmark-circle' }
    : o === 'snoozed' ? { c: colors.primary, t: 'Snoozed', i: 'time' }
    : o === 'stopped' ? { c: colors.accent, t: 'Emergency stop', i: 'alert-circle' } : { c: colors.accent, t: 'Missed', i: 'close-circle' };

  const exportCsv = async () => {
    const rows = [['date', 'time', 'label', 'outcome', 'detail', 'ring_seconds'], ...history.map((h) => {
      const d = new Date(h.at);
      return [d.toISOString(), `${pad(h.hour)}:${pad(h.minute)}`, h.label, h.outcome, h.detail ?? '', String(h.ringSeconds)];
    })];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    try { await Share.share({ message: csv, title: 'Aurora alarm history' }); } catch {}
  };

  const R = 15.9155, C = 2 * Math.PI * R;
  return (
    <ScreenContainer header={<StackHeader title="Alarm History & Log" subtitle="Telemetry & wake metrics" onBack={() => nav.goBack()} />}>
      <Chips scroll small value={filter} onChange={setFilter} options={[{ label: 'All', value: 'all' }, { label: 'Dismissed', value: 'dismissed' }, { label: 'Snoozed', value: 'snoozed' }, { label: 'Missed / Held', value: 'missed' }]} />

      <GlassCard padding={20} radius={26}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt w="bold" s={10} c={colors.secondary} style={{ letterSpacing: 1 }}>CIRCADIAN SYNCHRONY</Txt>
            <Txt w="bold" s={16}>Optimal Wake Trend</Txt>
            <Txt s={12} c={colors.textMuted}>{history.length ? `You dismiss alarms in about ${stats.avgReaction}s on average.` : 'No data yet — ring an alarm to start tracking.'}</Txt>
          </View>
          <View style={{ width: 66, height: 66, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={66} height={66} viewBox="0 0 36 36" style={{ position: 'absolute' }}>
              <Circle cx={18} cy={18} r={R} stroke={colors.track} strokeWidth={3} fill="none" />
              <Circle cx={18} cy={18} r={R} stroke={colors.secondary} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeDasharray={`${(stats.wakeRate / 100) * C} ${C}`} rotation={-90} origin="18,18" />
            </Svg>
            <Txt mono w="bold" s={12}>{stats.wakeRate}%</Txt>
          </View>
        </View>
      </GlassCard>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <GlassCard style={{ flex: 1 }} padding={14} radius={18} border={colors.secondary + '44'}>
          <Txt w="light" s={30} c={colors.secondary}>{streak}</Txt>
          <Txt w="semibold" s={11}>Day streak</Txt>
          <Txt s={10} c={colors.textMuted}>{streak > 0 ? 'Keep it going 🔥' : 'Dismiss an alarm today'}</Txt>
        </GlassCard>
        <GlassCard style={{ flex: 1 }} padding={14} radius={18} border={colors.primary + '44'}>
          <Txt w="light" s={30} c={colors.primary}>{stats.avgReaction.toString().padStart(2, '0')}s</Txt>
          <Txt w="semibold" s={11}>Avg dismiss speed</Txt>
          <Txt s={10} c={colors.textMuted}>Ring to dismissal</Txt>
        </GlassCard>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          { l: 'Wake Rate', v: `${stats.wakeRate}%`, s: `${stats.total} events`, c: colors.secondary, i: 'shield-checkmark-outline' },
          { l: 'Snooze Avg', v: stats.snoozePerDay.toFixed(1), s: 'per active day', c: colors.primary, i: 'time-outline' },
          { l: 'Avg Dismiss', v: stats.avgDismissMinutes == null ? '—' : formatHMString(Math.floor(stats.avgDismissMinutes / 60), stats.avgDismissMinutes % 60, true), s: stats.avgDismissMinutes == null ? 'no data' : `±${stats.deviation}m`, c: colors.accent, i: 'stopwatch-outline' },
        ].map((m) => (
          <GlassCard key={m.l} style={{ flex: 1 }} padding={12} radius={16}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Ionicons name={m.i as any} size={12} color={m.c} /><Txt w="bold" s={9} c={m.c} style={{ textTransform: 'uppercase' }}>{m.l}</Txt></View>
            <Txt w="light" s={20} style={{ marginVertical: 8 }}>{m.v}</Txt>
            <Txt s={9} c={colors.textMuted}>{m.s}</Txt>
          </GlassCard>
        ))}
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt w="bold" s={12} style={{ letterSpacing: 1 }}>RECENT ACTIVITY</Txt>
          <Txt mono s={10} c={colors.textMuted}>{history.length} events</Txt>
        </View>
        {groups.length === 0 ? (
          <GlassCard style={{ alignItems: 'center', gap: 6 }} padding={28}>
            <Ionicons name="pulse-outline" size={32} color={colors.textDim} />
            <Txt w="semibold" s={13}>Nothing here yet</Txt>
            <Txt s={11} c={colors.textMuted} style={{ textAlign: 'center' }}>Every time an alarm rings, snoozes or is dismissed it will be logged here.</Txt>
          </GlassCard>
        ) : groups.map((g) => (
          <View key={dateKey(new Date(g[0].at))} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.secondary }} />
              <Txt w="bold" s={12}>{dayLabel(g[0].at)}</Txt>
            </View>
            {g.map((h) => {
              const m = meta(h.outcome);
              return (
                <GlassCard key={h.id} padding={12} radius={16} style={{ marginLeft: 18 }} border={h.outcome === 'stopped' || h.outcome === 'missed' ? colors.accent + '33' : undefined}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: m.c + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={m.i as any} size={16} color={m.c} /></View>
                      <View style={{ flex: 1 }}>
                        <Txt mono s={14}>{formatHMString(h.hour, h.minute, settings.use24h)}</Txt>
                        <Txt w="medium" s={11} c={colors.textMuted} numberOfLines={1}>{h.label}</Txt>
                        {h.detail ? <Txt s={10} c={colors.textDim} numberOfLines={1}>{h.detail}</Txt> : null}
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Txt w="semibold" s={10} c={m.c}>{m.t}</Txt>
                      <Txt mono s={10} c={colors.textDim}>{h.ringSeconds}s ring</Txt>
                    </View>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        ))}
      </View>

      <GlassCard padding={14} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}><Txt w="semibold" s={12}>Auto-clear logs &gt; 90 days</Txt><Txt s={10} c={colors.textMuted}>Keeps storage small</Txt></View>
        <AuroraSwitch value={settings.autoClearLogs} onValueChange={(v) => update({ autoClearLogs: v })} />
      </GlassCard>
      <Button title="Export history (CSV)" icon="download-outline" variant="gradient" onPress={exportCsv} disabled={history.length === 0} />
      <Button title="Clear all history" icon="trash-outline" variant="danger" disabled={history.length === 0}
        onPress={() => Alert.alert('Clear history?', 'This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: clearHistory }])} />
      <Txt s={10} c={colors.textDim} style={{ textAlign: 'center' }}>Stored only on this device. Nothing is uploaded.</Txt>
    </ScreenContainer>
  );
}
