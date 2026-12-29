import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSession } from '@/features/auth/use-session';

export function Logo() {
  return (
    <Image source={require('@/assets/images/logo.svg')} style={styles.logo} contentFit="contain" accessibilityLabel="NextDay" />
  );
}

/** The end of the header: login, or logout for a customer who is logged in. */
export function LoginButton() {
  const { t } = useTranslation();
  const { customer, signOut } = useSession();

  return (
    <PressableScale
      accessibilityRole="button"
      hitSlop={Spacing.two}
      onPress={() => (customer ? signOut() : router.push('/login'))}
      style={styles.button}>
      <ThemedText type="defaultBold" themeColor="brand">
        {customer ? t('logout') : t('login')}
      </ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  logo: { width: 142, height: 16 },
  button: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, marginEnd: Spacing.two },
});
