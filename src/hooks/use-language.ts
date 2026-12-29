import { useSyncExternalStore } from 'react';

import i18n, { changeLanguage, type Language } from '@/lib/i18n';

const subscribe = (onChange: () => void) => {
  i18n.on('languageChanged', onChange);
  return () => i18n.off('languageChanged', onChange);
};

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** The app's language and everything that follows from it. Texts come from `useTranslation`. */
export function useLanguage() {
  const language = useSyncExternalStore(subscribe, () => i18n.language as Language);
  const isRTL = language === 'ar';

  return {
    language,
    isRTL,
    switchLanguage: () => changeLanguage(isRTL ? 'en' : 'ar'),
    direction: isRTL ? ('rtl' as const) : ('ltr' as const),
    /** 28 → ٢٨ in Arabic, like the website. For amounts, not for phone numbers or codes. */
    digits: (value: number) =>
      isRTL ? String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]) : String(value),
  };
}
