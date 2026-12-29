import { Easing } from 'react-native-reanimated';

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
  // The black panels.
  dark: '#111114',
  onDark: '#ffffff',
  onDarkSecondary: '#a1a1aa',
  darkBorder: '#2a2a30',
  error: '#991b1b',
  errorSurface: '#fee2e2',
  // The grey shape shown while a photo or video loads, and the light that moves over it.
  skeleton: '#e9e9ed',
  skeletonLight: '#f7f7f9',
  overlay: 'rgba(0, 0, 0, 0.5)', // behind white icons on a photo or video
  star: '#fbbf24',
  whatsapp: '#25d366',
  instagram: '#cc2366',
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
  lg: 28,
  pill: 999,
} as const;

/**
 * All movement in the app: quick start, long soft landing, no bounce.
 * Phones with "Reduce Motion" turned on skip these animations by themselves (Reanimated does it).
 */
export const Motion = {
  /** A finger pressing a button or card. */
  press: { damping: 32, stiffness: 400 },
  /** Something appearing on the screen. */
  reveal: { duration: 800, easing: Easing.bezier(0.16, 1, 0.3, 1) },
  /** Something already on the screen that opens, closes or slides. */
  move: { duration: 380, easing: Easing.bezier(0.32, 0.72, 0, 1) },
  stagger: 80, // ms between items that appear one after another
  /** A loaded photo or video replacing its skeleton. */
  fade: { duration: 300 },
  /** One pass of the light over a skeleton (ms), the same speed as the website. */
  shimmer: 1500,
};
