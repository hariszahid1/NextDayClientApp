import { SymbolView } from 'expo-symbols';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Photo } from '@/components/media';
import { Reveal } from '@/components/reveal';
import { TextRoom, ThemedText } from '@/components/themed-text';
import { openPlans } from '@/constants/links';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/features/auth/use-session';
import { useTheme } from '@/hooks/use-theme';

import { layout } from './section';

// When the app starts, the first blocks wait this many steps, so the launch logo has faded before they move.
const LOGO_STEPS = 4;
let appJustStarted = true;

/** The top of the home page: headline, main button, photo and the four promises. */
export function Hero() {
  const theme = useTheme();
  const { t } = useTranslation('home');
  const { customer } = useSession();
  const firstName = customer?.name.split(' ')[0];

  const [start] = useState(() => (appJustStarted ? LOGO_STEPS : 0));
  useEffect(() => {
    appJustStarted = false;
  }, []);

  return (
    <>
      <Reveal order={start} style={[styles.eyebrow, { backgroundColor: theme.surface }]}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          {customer ? (firstName ? t('hero.welcomeName', { name: firstName }) : t('hero.welcome')) : t('hero.eyebrow')}
        </ThemedText>
      </Reveal>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={`${t('hero.titleTop')} ${t('hero.titleBottom')}`}
        style={layout.block}>
        <RisingLine order={start + 1}>
          <ThemedText type="hero" themeColor="brand">
            {t('hero.titleTop')}
          </ThemedText>
        </RisingLine>
        <RisingLine order={start + 2}>
          <ThemedText type="hero" numberOfLines={1} adjustsFontSizeToFit>
            {t('hero.titleBottom')}
          </ThemedText>
        </RisingLine>
      </View>
      <Reveal order={start + 3} style={layout.block}>
        <ThemedText themeColor="textSecondary">{t('hero.text')}</ThemedText>
      </Reveal>
      <Reveal order={start + 4} style={[layout.block, styles.action]}>
        <Button title={t('hero.button')} onPress={openPlans} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
          {t('hero.note')}
        </ThemedText>
      </Reveal>
      <Reveal order={start + 5} style={layout.block}>
        <HeroPhoto order={start + 5} />
        <View style={styles.promises}>
          {t('valueProps', { returnObjects: true }).map((text) => (
            <View key={text} style={[styles.promise, { backgroundColor: theme.surface }]}>
              <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={theme.brand} size={18} />
              <ThemedText type="smallBold" style={styles.promiseText}>
                {text}
              </ThemedText>
            </View>
          ))}
        </View>
      </Reveal>
    </>
  );
}

/** One line of the big headline: it slides up from behind an invisible edge. */
function RisingLine({ order, children }: { order: number; children: ReactNode }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(order * Motion.stagger, withTiming(1, Motion.reveal)));
  }, [order, progress]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: `${(1 - progress.get()) * 110}%` }] }));

  return (
    <View style={styles.risingLine}>
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </View>
  );
}

/** The photo starts slightly zoomed in and settles to its normal size. */
function HeroPhoto({ order }: { order: number }) {
  const scale = useSharedValue(1.12);
  useEffect(() => {
    scale.set(withDelay(order * Motion.stagger, withTiming(1, { ...Motion.reveal, duration: 1400 })));
  }, [order, scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View style={styles.photoFrame}>
      <Animated.View style={animatedStyle}>
        <Photo source={require('@/assets/images/hero.webp')} style={styles.photo} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    alignSelf: 'flex-start',
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  risingLine: { overflow: 'hidden', paddingTop: TextRoom.hero, marginTop: -TextRoom.hero },
  action: { gap: Spacing.two },
  centered: { textAlign: 'center' },
  photoFrame: { borderRadius: Radius.lg, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 1.1 },
  promises: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.two },
  // Two per row: each takes half of what is left after the gap.
  promise: {
    flexBasis: '45%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.md,
  },
  promiseText: { flex: 1 },
});
