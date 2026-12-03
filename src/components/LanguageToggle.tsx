import { useI18n } from '../i18n/I18nContext'
import type { Lang } from '../i18n/translations'
import styles from './LanguageToggle.module.css'

const languages: { code: Lang; name: string }[] = [
  { code: 'bg', name: 'Български' },
  { code: 'en', name: 'English' },
]

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useI18n()
  const label = lang === 'bg' ? 'Език' : 'Language'
  if (compact) {
    return (
      <label className={styles.compact} title={label}>
        <span aria-hidden="true">{lang.toUpperCase()}</span>
        <svg aria-hidden="true" viewBox="0 0 12 12" width="10" height="10"><path d="m2.5 4.5 3.5 3 3.5-3" fill="none" stroke="currentColor" strokeWidth="1.35" /></svg>
        <select aria-label={label} value={lang} onChange={({ currentTarget }) => {
          const value = currentTarget.value
          if (value === 'bg' || value === 'en') setLang(value)
        }}>
          {languages.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
        </select>
      </label>
    )
  }
  return (
    <div className={styles.toggle} role="group" aria-label={label}>
      {languages.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          aria-label={name}
          lang={code}
          aria-pressed={lang === code}
          className={`${styles.option} ${lang === code ? styles.active : ''}`}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
