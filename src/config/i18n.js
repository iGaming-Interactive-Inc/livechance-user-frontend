import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { getLocalLanguage } from '../utils/common-services/localstorage.services'
import { LANGUAGES } from '../utils/constants/index'
import translationsEN from './locales/en/index'
import translationsFR from './locales/fr'
import translationsIT from './locales/it'
import translationsES from './locales/es'
import translationsPT from './locales/pt'

i18n
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    debug: false,
    resources: {
      en: {
        ...translationsEN
      },
      fr: {
        ...translationsFR
      },
      it: {
        ...translationsIT
      },
      es: {
        ...translationsES
      },
      pt: {
        ...translationsPT
      }
    },
    lng: getLocalLanguage() || LANGUAGES[0].languageCode,
    nsSeparator: '::',
    interpolation: {
      escapeValue: false
    }
  })

export default i18n
