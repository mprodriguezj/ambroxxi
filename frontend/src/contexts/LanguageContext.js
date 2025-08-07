import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Importa desde la nueva ubicación
import enTranslations from '../locales/en.json';
import esTranslations from '../locales/es.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translations: enTranslations },
    es: { translations: esTranslations }
  },
  lng: 'es',
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
  defaultNS: 'translations'
});

export default i18n;