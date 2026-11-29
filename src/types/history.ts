export type Outcome = 'dismissed' | 'snoozed' | 'missed' | 'stopped';
export interface HistoryEntry {
  id: string;
  alarmId: string;
  label: string;
  hour: number;
  minute: number;
  at: number; // timestamp when the event happened
  outcome: Outcome;
  detail?: string;
  ringSeconds: number;
}
