/**
 * Design tokens: the only place colours, spacing, radius and motion are defined.
 * Screens never hard-code these values, so a brand or dark-mode change is one edit here.
 */

export const Colors = {
  brand: '#d83241', // NextDay red (same as the website)
  brandDark: '#c02938',
  onBrand: '#ffffff',
  text: '#111114',
  textSecondary: '#6b6b73',
  background: '#ffffff',
  surface: '#f4f4f6',
  border: '#e6e6ea',
  error: '#991b1b',
  errorSurface: '#fee2e2',
} as const;

export type ThemeColor = keyof typeof Colors;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

/** Spring settings for Reanimated: use these so every animation in the app feels the same. */
export const Motion = {
  press: { damping: 18, stiffness: 320 },
  enter: { damping: 18, stiffness: 160 },
  stagger: 60, // ms between items that enter one after another
} as const;
