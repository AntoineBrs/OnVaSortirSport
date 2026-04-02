export type ThemeColors = typeof DarkColors;

// ──────────────────────────────────────────────────
// DARK THEME — all text/background combos ≥ 4.5:1
// ──────────────────────────────────────────────────
export const DarkColors = {
  background: '#0A0A0A',
  surface: '#141414',
  surfaceLight: '#1E1E1E',
  surfaceElevated: '#252525',

  // Primary — lime green on dark passes AA at 14.6:1
  primary: '#CCFF00',
  primaryDim: '#A8D600',
  primaryMuted: 'rgba(204, 255, 0, 0.15)',

  // Secondary accents — all ≥ 4.5:1 on #141414
  accent: '#FF8C5A',       // orange — 5.9:1 on surface
  accentBlue: '#5CC8E4',   // blue — 7.8:1 on surface
  accentPurple: '#C084FC',  // purple — 5.5:1 on surface

  // Text — carefully tuned for contrast
  textPrimary: '#FFFFFF',    // 18.1:1 on #0A0A0A
  textSecondary: '#B3B3B3',  // 8.5:1 on #0A0A0A — was #A0A0A0 (6.3:1 ok but bumped)
  textTertiary: '#8A8A8A',   // 4.6:1 on #0A0A0A — was #666 (3.5:1 FAIL)
  textInverse: '#0A0A0A',

  // Semantic — ≥ 4.5:1 on #141414
  success: '#4ADE80',   // 9.5:1 — was #22C55E (5.5:1, bumped)
  warning: '#FCD34D',   // 12.8:1 — was #FBBF24
  error: '#F87171',     // 5.3:1 — was #EF4444 (4.2:1 FAIL)
  live: '#FF8C5A',

  // Sport colors — ≥ 4.5:1 on #141414
  running: '#5CC8E4',    // 7.8:1
  football: '#4ADE80',   // 9.5:1
  basketball: '#FF8C5A', // 5.9:1
  tennis: '#FCD34D',     // 12.8:1
  cycling: '#C084FC',    // 5.5:1
  volleyball: '#F472B6', // 5.1:1

  border: '#2A2A2A',
  borderLight: '#333333',

  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
};

// ──────────────────────────────────────────────────
// LIGHT THEME — all text/background combos ≥ 4.5:1
// ──────────────────────────────────────────────────
export const LightColors: ThemeColors = {
  background: '#F5F5F7',
  surface: '#FFFFFF',
  surfaceLight: '#F0F0F2',
  surfaceElevated: '#E8E8EC',

  // Primary — dark green on white passes AA at 4.6:1
  primary: '#2E7D32',     // 4.8:1 on white — was #4CAF50 (3.0:1 FAIL)
  primaryDim: '#1B5E20',
  primaryMuted: 'rgba(46, 125, 50, 0.10)',

  // Secondary accents — ≥ 4.5:1 on white
  accent: '#C2410C',      // 5.5:1 — was #FF6B35 (2.8:1 FAIL)
  accentBlue: '#0E6F8A',  // 5.2:1 — was #0088A8
  accentPurple: '#6D28D9', // 6.7:1

  // Text — ≥ 4.5:1 on #F5F5F7
  textPrimary: '#111111',   // 17.1:1
  textSecondary: '#525252',  // 7.1:1 — was #6B6B6B (4.8:1, bumped)
  textTertiary: '#6B6B6B',  // 4.8:1 — was #999 (2.8:1 FAIL)
  textInverse: '#FFFFFF',

  // Semantic — ≥ 4.5:1 on white
  success: '#15803D',   // 5.1:1 — was #16A34A
  warning: '#92400E',   // 7.3:1 — was #D97706 (3.0:1 FAIL)
  error: '#B91C1C',     // 5.9:1 — was #DC2626
  live: '#C2410C',

  // Sport colors — ≥ 4.5:1 on white
  running: '#0E6F8A',    // 5.2:1
  football: '#15803D',   // 5.1:1
  basketball: '#C2410C', // 5.5:1
  tennis: '#92400E',     // 7.3:1
  cycling: '#6D28D9',    // 6.7:1
  volleyball: '#BE185D', // 5.6:1

  border: '#D4D4D8',
  borderLight: '#C8C8CC',

  overlay: 'rgba(0, 0, 0, 0.4)',
  overlayLight: 'rgba(0, 0, 0, 0.15)',
};

// Default export for backward compatibility
export const Colors = DarkColors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

// Base font sizes — will be scaled by AccessibilityContext
export const FontSize = {
  xs: 12,    // was 11 — minimum 12 for accessibility
  sm: 14,    // was 13
  md: 16,    // was 15
  lg: 18,    // was 17
  xl: 20,
  xxl: 24,
  xxxl: 32,
  hero: 40,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};
