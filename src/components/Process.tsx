import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Process.module.css'

const process = {
  bg: {
    kicker: 'Как работим',
    title: 'От задача до внедряване',
    items: [
      { title: 'Ясен обхват', text: 'Уточняваме целта, функциите, бюджета и критериите за приемане.' },
      { title: 'Дизайн и архитектура', text: 'Проектираме UI/UX, данните и връзките между системите заедно с вас.' },
      { title: 'Разработка и тестове', text: 'Разработваме на етапи с автоматизирани тестове, проверки на интеграциите и натоварването.' },
      { title: 'Внедряване и поддръжка', text: 'Внедряваме в Linux и облачни среди, с наблюдение и план за поддръжка.' },
    ],
  },
  en: {
    kicker: 'How we work',
    title: 'From brief to deployment',
    items: [
      { title: 'Clear scope', text: 'We agree on the goal, features, budget and acceptance criteria.' },
      { title: 'Design and architecture', text: 'We design the UI/UX, data and system connections with you.' },
      { title: 'Build and test', text: 'We deliver in stages with automated tests, integration checks and load testing.' },
      { title: 'Deploy and support', text: 'We deploy to Linux and cloud environments with monitoring and a support plan.' },
    ],
  },
}

export function Process() {
  const { lang } = useI18n()
  const copy = process[lang]
  return (
    <section id="process" className={shared.section} aria-labelledby="process-heading">
      <div className={`container ${shared.spread} ${shared.band}`}>
        <header className={shared.chapterHead} data-signal-ignore>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="process-heading">{copy.title}</h2>
        </header>
        <ol className={`${shared.chapterBody} ${styles.steps}`}>
          {copy.items.map((step, index) => (
            <li key={index} data-signal-ignore>
              <span aria-hidden="true" className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
