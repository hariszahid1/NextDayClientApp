import { useDeferredValue } from 'react';

import { RevealScrollView } from '@/components/reveal';
import { useTabBarSpace } from '@/components/tab-bar';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

import { About, Closing, Footer, WhatsAppButton } from './about';
import { Faq } from './faq';
import { Hero } from './hero';
import { Comparison, Facts, MenuPreview, Steps, Why } from './info';
import { CookingVideo, Reviews } from './videos';

/** The website's homepage: the same sections and texts, in the same order. */
export function HomeScreen() {
  const { language } = useLanguage();

  // The key opens the page anew, with its opening movement, when the language changes.
  return <Page key={language} />;
}

function Page() {
  const theme = useTheme();
  const space = useTabBarSpace();
  // First false, and true a moment later: the top of the page is on the screen before the long rest is built.
  const showRest = useDeferredValue(true, false);

  return (
    <RevealScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ paddingTop: Spacing.three, paddingBottom: space + Spacing.three }}
      floating={<WhatsAppButton />}>
      <Hero />
      {showRest && (
        <>
          <CookingVideo />
          <Reviews />
          <Steps />
          <MenuPreview />
          <Why />
          <Comparison />
          <Facts />
          <Faq />
          <About />
          <Closing />
          <Footer />
        </>
      )}
    </RevealScrollView>
  );
}
