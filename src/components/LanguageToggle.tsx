import { useI18n } from '../i18n/I18nContext'
import type { Lang } from '../i18n/translations'
import styles from './LanguageToggle.module.css'

const languages: { code: Lang; name: string }[] = [
  { code: 'bg', name: 'Български' },
  { code: 'en', name: 'English' },
]

export function LanguageToggle() {
  const { lang, setLang } = useI18n()
  return (
    <div className={styles.toggle} role="group" aria-label={lang === 'bg' ? 'Език' : 'Language'}>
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
