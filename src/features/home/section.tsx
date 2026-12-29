import { StyleSheet } from 'react-native';

import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';

/** The title of a home section, with a line of text under it. */
export function SectionTitle({ title, text }: { title: string; text?: string }) {
  return (
    <Reveal style={[layout.block, styles.title]}>
      <ThemedText type="title" accessibilityRole="header">
        {title}
      </ThemedText>
      {text ? <ThemedText themeColor="textSecondary">{text}</ThemedText> : null}
    </Reveal>
  );
}

/** The spacing every home section shares. */
export const layout = StyleSheet.create({
  block: { paddingHorizontal: Spacing.three, marginBottom: Spacing.three },
  /** A big rounded panel, a little wider than the text around it. */
  panel: { marginHorizontal: Spacing.two, marginTop: Spacing.four, borderRadius: Radius.lg, overflow: 'hidden' },
  /** The content of a list that scrolls sideways. */
  sideways: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.three, gap: Spacing.two },
});

const styles = StyleSheet.create({
  title: { paddingTop: Spacing.five, gap: Spacing.two },
});
