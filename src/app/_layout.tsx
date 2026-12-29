import { DefaultTheme, LocaleProvider, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors } from '@/constants/theme';
import { SessionProvider } from '@/features/auth/use-session';
import { useLanguage } from '@/hooks/use-language';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.brand,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.border,
  },
};

export default function RootLayout() {
  const { t } = useTranslation('auth');
  const { direction, isRTL } = useLanguage();

  return (
    // Arabic runs from right to left. `direction` turns the pages around, LocaleProvider the headers and
    // the iPhone's page slide and swipe-back. Both change at once, without restarting the app.
    <GestureHandlerRootView style={[styles.root, { direction }]}>
      <SessionProvider>
        <LocaleProvider direction={direction}>
          <ThemeProvider value={navigationTheme}>
            {/* Native iOS/Android navigation: real headers and swipe-back. Android gets the iPhone slide too. */}
            <Stack
              screenOptions={{
                headerTintColor: Colors.text,
                headerShadowVisible: false,
                headerBackButtonDisplayMode: 'minimal',
                animation: isRTL ? 'ios_from_left' : 'ios_from_right',
              }}>
              {/* Home, Menu and More, with the bar at the bottom. Every other page slides over them. */}
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              {/* These two start with their own big title. */}
              <Stack.Screen name="about" options={{ title: '' }} />
              <Stack.Screen name="faq" options={{ title: '' }} />
              <Stack.Screen name="login" options={{ title: t('header'), presentation: 'modal', animation: 'slide_from_bottom' }} />
            </Stack>
            <StatusBar style="dark" />
          </ThemeProvider>
        </LocaleProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
