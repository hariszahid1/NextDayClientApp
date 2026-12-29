import { StyleSheet, Text, type TextProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'hero' | 'title' | 'subtitle' | 'default' | 'defaultBold' | 'small' | 'smallBold' | 'tiny';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const { language } = useLanguage();

  return (
    <Text
      style={[styles.text, { color: theme[themeColor ?? 'text'] }, styles[type], language === 'ar' && arabic[type], style]}
      {...rest}
    />
  );
}

/**
 * Free room above every text. An iPhone cuts off everything that sticks out of a text's own box, and Arabic does:
 * the top of أ, the dots of ق and ة. The room makes the box higher without moving anything on the page (the same
 * height as a negative margin). Android does not cut, so look at a change here on an iPhone.
 * So never give a text its own `paddingTop` or `marginTop`: put that space on the view around it.
 */
export const TextRoom = { hero: 18, title: 12, subtitle: 10, default: 8, small: 6, tiny: 6 } as const;

const roomAbove = (height: number) => ({ paddingTop: height, marginTop: -height });

const styles = StyleSheet.create({
  // React Native reads "left" as "start of the line": right in Arabic.
  text: { textAlign: 'left' },
  hero: { fontSize: 46, lineHeight: 52, fontWeight: 800, letterSpacing: -1.2, ...roomAbove(TextRoom.hero) },
  title: { fontSize: 30, lineHeight: 36, fontWeight: 700, letterSpacing: -0.6, ...roomAbove(TextRoom.title) },
  subtitle: { fontSize: 20, lineHeight: 26, fontWeight: 600, ...roomAbove(TextRoom.subtitle) },
  default: { fontSize: 16, lineHeight: 22, fontWeight: 400, ...roomAbove(TextRoom.default) },
  defaultBold: { fontSize: 16, lineHeight: 22, fontWeight: 600, ...roomAbove(TextRoom.default) },
  small: { fontSize: 13, lineHeight: 18, fontWeight: 400, ...roomAbove(TextRoom.small) },
  smallBold: { fontSize: 13, lineHeight: 18, fontWeight: 600, ...roomAbove(TextRoom.small) },
  tiny: { fontSize: 11, lineHeight: 14, fontWeight: 400, ...roomAbove(TextRoom.tiny) },
});

// Arabic letters are joined, so they get no letter spacing, and they need a little more height.
const arabic = StyleSheet.create({
  hero: { lineHeight: 64, letterSpacing: 0 },
  title: { lineHeight: 44, letterSpacing: 0 },
  subtitle: { lineHeight: 30 },
  default: { lineHeight: 26 },
  defaultBold: { lineHeight: 26 },
  small: { lineHeight: 21 },
  smallBold: { lineHeight: 21 },
  tiny: { lineHeight: 16 },
});
