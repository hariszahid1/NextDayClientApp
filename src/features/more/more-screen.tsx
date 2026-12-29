import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal, RevealScrollView } from '@/components/reveal';
import { useTabBarSpace } from '@/components/tab-bar';
import { ThemedText } from '@/components/themed-text';
import { openInstagram, openWhatsApp } from '@/constants/links';
import { Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/features/auth/use-session';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

/** Everything that is not a main page: login, about us, questions, language and contact. */
export function MoreScreen() {
  const { language } = useLanguage();
  // The key opens the page anew, with its opening movement, when the language changes.
  return <More key={language} />;
}

function More() {
  const theme = useTheme();
  const { t } = useTranslation(['common', 'home', 'auth']);
  const { switchLanguage } = useLanguage();
  const { customer, signOut } = useSession();
  const space = useTabBarSpace();

  return (
    <RevealScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: space + Spacing.three }]}>
      <Reveal style={[styles.welcome, { backgroundColor: theme.dark }]}>
        <ThemedText type="title" themeColor="onDark" accessibilityRole="header">
          {customer ? t('home:hero.welcomeName', { name: customer.name }) : t('auth:title')}
        </ThemedText>
        {!customer && <Button title={t('login')} onPress={() => router.push('/login')} />}
      </Reveal>

      <Reveal order={1} style={[styles.group, { backgroundColor: theme.surface }]}>
        <Row
          icon={<RowIcon name={{ ios: 'info.circle', android: 'info', web: 'info' }} />}
          label={t('home:about.title')}
          onPress={() => router.push('/about')}
        />
        <Row
          icon={<RowIcon name={{ ios: 'questionmark.circle', android: 'help', web: 'help' }} />}
          label={t('home:faq.title')}
          onPress={() => router.push('/faq')}
        />
        <Row
          icon={<RowIcon name={{ ios: 'globe', android: 'language', web: 'language' }} />}
          label={t('language')}
          value={t('otherLanguage')}
          hint={t('changeLanguage')}
          onPress={switchLanguage}
        />
        {customer && (
          <Row
            icon={<RowIcon name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} />}
            label={t('logout')}
            onPress={signOut}
          />
        )}
      </Reveal>

      <Reveal order={2} style={styles.contact}>
        <ThemedText type="subtitle" accessibilityRole="header">
          {t('home:footer.contact')}
        </ThemedText>
      </Reveal>
      <Reveal order={3} style={[styles.group, { backgroundColor: theme.surface }]}>
        <Row
          icon={<Brand source={require('@/assets/images/home/whatsapp.svg')} color={theme.whatsapp} />}
          label={t('whatsapp')}
          onPress={openWhatsApp}
        />
        <Row
          icon={<Brand source={require('@/assets/images/home/instagram.svg')} color={theme.instagram} />}
          label={t('instagram')}
          onPress={openInstagram}
        />
      </Reveal>

      <Reveal order={4} style={styles.rights}>
        <ThemedText type="small" themeColor="textSecondary">
          {t('home:footer.rights')}
        </ThemedText>
      </Reveal>
    </RevealScrollView>
  );
}

type RowProps = {
  icon: ReactNode;
  label: string;
  /** Shown at the end instead of the arrow. */
  value?: string;
  /** What a tap does, for screen readers, when the label does not say it. */
  hint?: string;
  onPress: () => void;
};

function Row({ icon, label, value, hint, onPress }: RowProps) {
  const theme = useTheme();
  const { isRTL } = useLanguage();

  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={hint ?? label} onPress={onPress} style={styles.row}>
      {icon}
      <ThemedText type="defaultBold" style={styles.label}>
        {label}
      </ThemedText>
      {value ? (
        <ThemedText type="defaultBold" themeColor="brand">
          {value}
        </ThemedText>
      ) : (
        <SymbolView
          name={
            isRTL
              ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }
              : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
          }
          tintColor={theme.textSecondary}
          size={18}
        />
      )}
    </PressableScale>
  );
}

function RowIcon({ name }: { name: SymbolViewProps['name'] }) {
  const theme = useTheme();
  return (
    <View style={[styles.icon, { backgroundColor: theme.background }]}>
      <SymbolView name={name} tintColor={theme.brand} size={22} />
    </View>
  );
}

function Brand({ source, color }: { source: number; color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: color }]}>
      <Image source={source} style={styles.brand} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: Spacing.three, paddingTop: Spacing.two, gap: Spacing.three },
  welcome: { borderRadius: Radius.lg, padding: Spacing.four, gap: Spacing.four },
  group: { borderRadius: Radius.lg, paddingVertical: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 60, paddingHorizontal: Spacing.three },
  icon: { width: 42, height: 42, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  brand: { width: 22, height: 22 },
  label: { flex: 1 },
  contact: { paddingTop: Spacing.three, paddingHorizontal: Spacing.two },
  rights: { alignItems: 'center', paddingTop: Spacing.two },
});
