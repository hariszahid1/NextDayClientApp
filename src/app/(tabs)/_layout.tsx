import { Tabs } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';

import { LoginButton, Logo } from '@/components/header';
import { TabBar } from '@/components/tab-bar';

/** The pages of the bar at the bottom. They stay open, so going back to one is instant and keeps its place. */
export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        animation: 'fade',
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        headerTitle: () => <Logo />,
        headerRight: () => <LoginButton />,
      }}>
      <Tabs.Screen name="index" options={{ title: t('home') }} />
      <Tabs.Screen name="menu" options={{ title: t('menu') }} />
      {/* Login is in the page itself. */}
      <Tabs.Screen name="more" options={{ title: t('more'), headerRight: undefined }} />
    </Tabs>
  );
}
