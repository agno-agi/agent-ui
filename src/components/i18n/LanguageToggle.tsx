'use client'

import { Languages } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { changeLanguage } from '@/i18n'
import { cn } from '@/lib/utils'

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { t, i18n } = useTranslation()
  const isChinese = i18n.resolvedLanguage === 'zh-CN'
  const next = isChinese ? 'en' : 'zh-CN'
  const label = isChinese ? t('language.chinese') : 'EN'

  return (
    <button
      type="button"
      onClick={() => void changeLanguage(next)}
      title={t('language.switch')}
      aria-label={t('language.switch')}
      className={cn(
        'flex items-center gap-1.5 rounded-md px-1.5 py-1 font-dmmono text-xs text-muted transition-colors hover:bg-background-secondary hover:text-primary',
        compact && 'justify-center px-1'
      )}
    >
      <Languages className="h-3.5 w-3.5" />
      {!compact && <span className="uppercase">{label}</span>}
    </button>
  )
}
