import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RevealScrollView } from '@/components/reveal';
import { Spacing } from '@/constants/theme';
import { About } from '@/features/home/about';
import { Faq } from '@/features/home/faq';
import { useTheme } from '@/hooks/use-theme';

// The pages behind "More": the same sections as on Home, each on its own page.
export const AboutScreen = () => <InfoPage><About /></InfoPage>;
export const FaqScreen = () => <InfoPage><Faq /></InfoPage>;

function InfoPage({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();

  return (
    <RevealScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ paddingBottom: bottom + Spacing.five }}>
      {children}
    </RevealScrollView>
  );
}
