export type Palette = {
  mode: 'night' | 'dawn';
  bg: string; bgDeep: string; surface: string; surfaceHigh: string; surfaceHighest: string;
  glass: string; glassStrong: string; border: string;
  text: string; textMuted: string; textDim: string;
  primary: string; secondary: string; accent: string; amber: string;
  onSecondary: string; tabBar: string; track: string;
};

export const nightPalette: Palette = {
  mode: 'night',
  bg: '#0b0d1b', bgDeep: '#070810', surface: '#191b29', surfaceHigh: '#222538', surfaceHighest: '#2b2e44',
  glass: 'rgba(25,27,41,0.72)', glassStrong: 'rgba(43,46,68,0.6)', border: 'rgba(255,255,255,0.08)',
  text: '#f1f5f9', textMuted: '#94a3b8', textDim: '#64748b',
  primary: '#8b5cf6', secondary: '#38bdf8', accent: '#f43f5e', amber: '#fbbf24',
  onSecondary: '#0b0d1b', tabBar: 'rgba(11,13,27,0.94)', track: '#1f2238',
};

export const dawnPalette: Palette = {
  mode: 'dawn',
  bg: '#f7f2fb', bgDeep: '#efe7f7', surface: '#ece6f5', surfaceHigh: '#e2daf0', surfaceHighest: '#d3c9e8',
  glass: 'rgba(255,255,255,0.82)', glassStrong: 'rgba(255,255,255,0.92)', border: 'rgba(60,40,120,0.12)',
  text: '#1e1b3a', textMuted: '#5b5877', textDim: '#8a86a5',
  primary: '#7c3aed', secondary: '#0284c7', accent: '#e11d48', amber: '#d97706',
  onSecondary: '#ffffff', tabBar: 'rgba(247,242,251,0.96)', track: '#ddd4ee',
};

export const fonts = {
  light: 'Sora_300Light',
  regular: 'Sora_400Regular',
  medium: 'Sora_500Medium',
  semibold: 'Sora_600SemiBold',
  bold: 'Sora_700Bold',
} as const;
