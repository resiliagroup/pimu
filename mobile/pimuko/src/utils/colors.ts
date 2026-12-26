/**
 * Theme tokens shared by the radial pet engine.
 *
 * UI chrome values below track src/theme/tokens.ts; the creature-body
 * palette (egg through evolutionGlow) is engine-owned and frozen.
 */

export const colors = {
  background: '#13121D',
  surface: '#161523',
  text: '#F7F6FF',
  textMuted: '#A19EB9',
  primary: '#CCFF00',

  egg: '#D4C8B8',
  coinling: '#f59e0b',
  coinlingGlow: '#fbbf24',
  hodler: '#5844ED',
  hodlerGlow: '#7868F2',
  whale: '#796AEA',
  whaleGlow: '#9387F2',

  sclera: '#f5f5f5',
  pupil: '#131029',
  evolutionGlow: '#FFD700',
} as const;

export type ColorToken = keyof typeof colors;
