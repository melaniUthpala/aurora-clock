import AsyncStorage from '@react-native-async-storage/async-storage';

const P = 'aurora:';
export async function getJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(P + key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
export async function setJSON(key: string, value: unknown) {
  try { await AsyncStorage.setItem(P + key, JSON.stringify(value)); } catch {}
}
export async function exportAll(): Promise<string> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(P));
  const pairs = await AsyncStorage.multiGet(keys);
  return JSON.stringify(Object.fromEntries(pairs.map(([k, v]) => [k, v ? JSON.parse(v) : null])), null, 2);
}
