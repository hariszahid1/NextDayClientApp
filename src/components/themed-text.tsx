import { StyleSheet, Text, type TextProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'hero' | 'title' | 'subtitle' | 'default' | 'defaultBold' | 'small' | 'smallBold' | 'tiny';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  hero: { fontSize: 46, lineHeight: 52, fontWeight: 800, letterSpacing: -1.2 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: 700, letterSpacing: -0.6 },
  subtitle: { fontSize: 20, lineHeight: 26, fontWeight: 600 },
  default: { fontSize: 16, lineHeight: 22, fontWeight: 400 },
  defaultBold: { fontSize: 16, lineHeight: 22, fontWeight: 600 },
  small: { fontSize: 13, lineHeight: 18, fontWeight: 400 },
  smallBold: { fontSize: 13, lineHeight: 18, fontWeight: 600 },
  tiny: { fontSize: 11, lineHeight: 14, fontWeight: 400 },
});
