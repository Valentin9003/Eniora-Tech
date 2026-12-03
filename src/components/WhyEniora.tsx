import shared from './StudioSections.module.css'
import { CelestialTargets } from './cinema/CelestialTargets'
import { useI18n } from '../i18n/I18nContext'
import styles from './WhyEniora.module.css'

const notes = {
  bg: {
    eyebrow: 'Студиото', title: 'Работа със студиото',
    audience: 'Кога можем да помогнем',
    audienceText: 'Когато стартирате онлайн магазин, заменяте работа в таблици или свързвате няколко системи, започваме с процеса, който искате да подобрите.',
    scope: 'Собственост и достъп',
    scopeText: 'Получавате изходния код и достъп до данните на проекта. Това позволява на вашия екип да поддържа системата и да планира следващата версия.',
  },
  en: {
    eyebrow: 'The studio', title: 'Working with the studio',
    audience: 'When we can help',
    audienceText: 'Whether you are launching a store, moving a workflow out of spreadsheets or connecting existing systems, we start with the process you want to improve.',
    scope: 'Ownership and access',
    scopeText: 'You receive the source code and access to the project data, so your team can maintain the system and plan its next release.',
  },
}

export function WhyEniora() {
  const { lang } = useI18n()
  const t = notes[lang]
  return (
    <section id="why" className={shared.section} aria-labelledby="studio-heading">
      <div className={`container ${shared.spread} ${shared.band}`}>
        <header className={shared.chapterHead}><p className="eyebrow">{t.eyebrow}</p><h2 id="studio-heading" className={styles.heading}>{t.title}</h2></header>
        <CelestialTargets className={shared.aperture} />
        <div className={`${shared.chapterBody} ${styles.notes}`}>
          <div id="audience"><h3>{t.audience}</h3><p>{t.audienceText}</p></div>
          <div id="boundaries"><h3>{t.scope}</h3><p>{t.scopeText}</p></div>
        </div>
      </div>
    </section>
  )
}
