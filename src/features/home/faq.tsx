import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Motion, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { layout, SectionTitle } from './section';

/** Frequently asked questions: a tap opens the answer. */
export function Faq() {
  const { t } = useTranslation('home');

  return (
    <>
      <SectionTitle title={t('faq.title')} />
      <Reveal order={1} style={layout.block}>
        {t('faq.items', { returnObjects: true }).map((item) => (
          <FaqRow key={item.question} {...item} />
        ))}
      </Reveal>
    </>
  );
}

function FaqRow({ question, answer }: { question: string; answer: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const progress = useSharedValue(0); // 0 closed, 1 open
  const answerHeight = useSharedValue(0);

  const answerStyle = useAnimatedStyle(() => ({ height: progress.get() * answerHeight.get(), opacity: progress.get() }));
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.get() * 180}deg` }] }));

  const toggle = () => {
    progress.set(withTiming(open ? 0 : 1, Motion.move));
    setOpen(!open);
  };

  return (
    <View style={[styles.faq, { borderColor: theme.border }]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={styles.faqQuestion}>
        <ThemedText type="defaultBold" style={styles.flex}>
          {question}
        </ThemedText>
        <Animated.View style={chevronStyle}>
          <SymbolView
            name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
            tintColor={theme.textSecondary}
            size={18}
          />
        </Animated.View>
      </PressableScale>
      <Animated.View
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
        style={[styles.faqAnswer, answerStyle]}>
        {/* Kept out of the layout, so its full height is known before it opens. */}
        <View style={styles.faqAnswerText} onLayout={(event) => answerHeight.set(event.nativeEvent.layout.height)}>
          <ThemedText themeColor="textSecondary">{answer}</ThemedText>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  faq: { borderBottomWidth: 1 },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.three },
  faqAnswer: { overflow: 'hidden' },
  // The little space at the top: `faqAnswer` cuts what sticks out, see TextRoom.
  faqAnswerText: { position: 'absolute', top: 0, start: 0, end: 0, paddingTop: Spacing.one, paddingBottom: Spacing.three },
});
