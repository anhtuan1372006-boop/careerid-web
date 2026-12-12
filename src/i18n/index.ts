import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import vi from './vi.json';
import en from './en.json';

const savedLang =
  typeof window !== 'undefined' ? window.localStorage.getItem('careerid_ui_lang') || 'vi' : 'vi';

i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  lng: savedLang === 'en' ? 'en' : 'vi',
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false,
  },
});

export function setUiLanguage(lang: 'vi' | 'en') {
  i18n.changeLanguage(lang);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('careerid_ui_lang', lang);
    document.documentElement.lang = lang;
  }
}

export default i18n;
