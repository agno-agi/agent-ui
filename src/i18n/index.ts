import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import zhCN from './locales/zh-CN.json'

export const LANGUAGE_STORAGE_KEY = 'agent-ui.language'
export type AppLanguage = 'en' | 'zh-CN'

export function detectLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en'

  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (stored === 'en' || stored === 'zh-CN') return stored

  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language]
  return languages.some((language) => language.toLowerCase().startsWith('zh'))
    ? 'zh-CN'
    : 'en'
}

export function applyLanguageToDocument(language: string) {
  if (typeof document === 'undefined') return
  document.documentElement.lang = language
  document.title = i18n.t('app.title')
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      'zh-CN': { translation: zhCN }
    },
    // Keep the server render deterministic. I18nProvider switches to the
    // browser language on mount, before rendering the application.
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'zh-CN'],
    interpolation: { escapeValue: false },
    react: { useSuspense: false }
  })
}

i18n.off('languageChanged', applyLanguageToDocument)
i18n.on('languageChanged', (language) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  }
  applyLanguageToDocument(language)
})

export async function changeLanguage(language: AppLanguage) {
  if (i18n.resolvedLanguage !== language) {
    await i18n.changeLanguage(language)
  }
  applyLanguageToDocument(language)
}

export default i18n
