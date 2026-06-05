import { useI18n } from '../i18n/I18nContext'
import type { Lang } from '../i18n/translations'
import styles from './LanguageToggle.module.css'

const options: { code: Lang; label: string }[] = [
  { code: 'bg', label: 'BG' },
  { code: 'en', label: 'EN' },
]

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang } = useI18n()

  return (
    <div
      className={[styles.toggle, className].filter(Boolean).join(' ')}
      role="group"
      aria-label="Language"
    >
      {options.map((option) => (
        <button
          key={option.code}
          type="button"
          className={[styles.option, lang === option.code ? styles.active : '']
            .filter(Boolean)
            .join(' ')}
          aria-pressed={lang === option.code}
          onClick={() => setLang(option.code)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
