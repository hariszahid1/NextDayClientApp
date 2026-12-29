import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors } from '@/constants/theme';
import { SessionProvider } from '@/features/auth/use-session';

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
  return (
    <GestureHandlerRootView style={styles.root}>
      <SessionProvider>
        <ThemeProvider value={navigationTheme}>
          {/* Native iOS/Android navigation: real headers and swipe-back. Android gets the iPhone slide too. */}
          <Stack
            screenOptions={{
              headerTintColor: Colors.text,
              headerShadowVisible: false,
              headerBackButtonDisplayMode: 'minimal',
              animation: 'ios_from_right',
            }}>
            <Stack.Screen name="index" options={{ title: 'NextDay' }} />
            <Stack.Screen name="menu" options={{ title: 'Menu' }} />
            <Stack.Screen name="login" options={{ title: 'Login', presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack>
          <StatusBar style="dark" />
        </ThemeProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
