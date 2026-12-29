import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Photo } from '@/components/media';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal, useScroll } from '@/components/reveal';
import { useTabBarSpace } from '@/components/tab-bar';
import { ThemedText } from '@/components/themed-text';
import { openInstagram, openPlans, openWhatsApp } from '@/constants/links';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { layout, SectionTitle } from './section';

export function About() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <>
      <SectionTitle title={t('about.title')} text={t('about.text')} />
      <Reveal order={1} style={[layout.block, styles.about]}>
        <View style={styles.location}>
          <SymbolView name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} tintColor={theme.brand} size={20} />
          <ThemedText type="smallBold" style={styles.flex}>
            {t('about.location')}
          </ThemedText>
        </View>
        <Photo source={require('@/assets/images/home/kitchen.webp')} style={styles.kitchen} />
      </Reveal>
    </>
  );
}

/** The last call: start a plan. */
export function Closing() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <Reveal style={[layout.panel, { backgroundColor: theme.surface }]}>
      <Photo source={require('@/assets/images/home/dishes.webp')} style={styles.dishes} />
      <View style={styles.closing}>
        <ThemedText type="title" accessibilityRole="header">
          {t('closing.title')}
        </ThemedText>
        <ThemedText themeColor="textSecondary">{t('closing.text')}</ThemedText>
        <Button title={t('closing.button')} onPress={openPlans} />
      </View>
    </Reveal>
  );
}

export function Footer() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <Reveal style={styles.footer}>
      <ThemedText type="subtitle">{t('footer.contact')}</ThemedText>
      <View style={styles.contacts}>
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel="WhatsApp"
          onPress={openWhatsApp}
          style={[styles.contact, { backgroundColor: theme.whatsapp }]}>
          <Image source={require('@/assets/images/home/whatsapp.svg')} style={styles.contactIcon} />
        </PressableScale>
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel="Instagram"
          onPress={openInstagram}
          style={[styles.contact, { backgroundColor: theme.instagram }]}>
          <Image source={require('@/assets/images/home/instagram.svg')} style={styles.contactIcon} />
        </PressableScale>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {t('footer.rights')}
      </ThemedText>
    </Reveal>
  );
}

const FOOTER_HEIGHT = 200;

/** Floats above the page. It slides away at the footer, which has the same button. */
export function WhatsAppButton() {
  const theme = useTheme();
  const { t } = useTranslation('home');
  const bottom = useTabBarSpace();
  const scroll = useScroll();
  const shown = useSharedValue(0);

  useAnimatedReaction(
    () => scroll.contentHeight.get() > 0 && scroll.offset.get() + scroll.height.get() < scroll.contentHeight.get() - FOOTER_HEIGHT,
    (aboveFooter, before) => {
      if (aboveFooter !== before) shown.set(withTiming(aboveFooter ? 1 : 0, Motion.move));
    },
  );
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * 140 }],
  }));

  return (
    <Animated.View style={[styles.floating, { bottom }, animatedStyle]}>
      <PressableScale
        accessibilityRole="link"
        accessibilityLabel={`${t('footer.contact')}, WhatsApp`}
        onPress={openWhatsApp}
        style={[styles.contact, styles.floatingButton, { backgroundColor: theme.whatsapp }]}>
        <Image source={require('@/assets/images/home/whatsapp.svg')} style={styles.contactIcon} />
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  about: { gap: Spacing.three },
  location: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  kitchen: { width: '100%', aspectRatio: 1.1, borderRadius: Radius.lg },
  dishes: { width: '100%', aspectRatio: 1.5 },
  closing: { padding: Spacing.four, gap: Spacing.three },
  footer: { alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.five },
  contacts: { flexDirection: 'row', gap: Spacing.three },
  contact: { width: 52, height: 52, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  contactIcon: { width: 26, height: 26 },
  floating: { position: 'absolute', end: Spacing.three },
  floatingButton: { boxShadow: '0 6px 16px rgba(0, 0, 0, 0.18)' },
});
