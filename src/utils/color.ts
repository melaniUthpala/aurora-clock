// Lighten (f>0) or darken (f<0) a #rrggbb colour. Non-hex values are returned untouched.
export function shade(hex: string, f: number) {
  const m = /^#([0-9a-f]{6})/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const t = f < 0 ? 0 : 255, a = Math.abs(f);
  const ch = (v: number) => Math.round(v + (t - v) * a);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
// Opaque face + edge colours for a 3D button in the given theme mode.
export function tone(hex: string, mode: 'night' | 'dawn') {
  return mode === 'night' ? { face: shade(hex, -0.68), edge: shade(hex, -0.86) } : { face: shade(hex, 0.86), edge: shade(hex, 0.55) };
}
export function neutral(surface: string, mode: 'night' | 'dawn') {
  return { face: surface, edge: mode === 'night' ? shade(surface, -0.6) : shade(surface, -0.16) };
}
