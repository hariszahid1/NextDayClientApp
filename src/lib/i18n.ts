import { getLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import arAuth from '@/locales/ar/auth.json';
import arCommon from '@/locales/ar/common.json';
import arHome from '@/locales/ar/home.json';
import arMenu from '@/locales/ar/menu.json';
import enAuth from '@/locales/en/auth.json';
import enCommon from '@/locales/en/common.json';
import enHome from '@/locales/en/home.json';
import enMenu from '@/locales/en/menu.json';

/**
 * All texts of the app, in both languages. One file per feature in src/locales/<language>/.
 * `typeof en` makes the type check fail when a text exists in English but not in Arabic.
 */
const en = { common: enCommon, home: enHome, menu: enMenu, auth: enAuth };
const ar: typeof en = { common: arCommon, home: arHome, menu: arMenu, auth: arAuth };

export type Language = 'en' | 'ar';
const isLanguage = (value: unknown): value is Language => value === 'en' || value === 'ar';

const STORAGE_KEY = 'language';

/** What the customer chose last time, else the phone's language, else Arabic (like the website). */
function startLanguage(): Language {
  try {
    const saved = Storage.getItemSync(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // The saved choice is a comfort: without it the app still opens, in the phone's language.
  }
  return getLocales().map((locale) => locale.languageCode).find(isLanguage) ?? 'ar';
}

const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources: { en, ar },
  lng: startLanguage(),
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: { escapeValue: false }, // React Native shows plain text, there is no HTML to protect
});

export function changeLanguage(language: Language) {
  void i18n.changeLanguage(language);
  Storage.setItem(STORAGE_KEY, language).catch(() => {});
}

// Makes t('...') know every key: a typo is an error in the editor.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof en;
  }
}

export default i18n;
