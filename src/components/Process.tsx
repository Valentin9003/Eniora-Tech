import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Process.module.css'

const process = {
  bg: {
    kicker: 'Подход',
    title: 'От архитектурата до внедряването',
    intro: 'Поемаме цял продукт или конкретен модул. Развиваме съществуващ код и работим с вътрешни технически екипи.',
    items: [
      {
        title: 'Технически анализ',
        text: 'Уточняваме бизнес правилата, зависимостите, натоварването и критичните сценарии.',
      },
      {
        title: 'Архитектура и обхват',
        text: 'Определяме модулите, обмена на данни, етапите и критериите за приемане.',
      },
      {
        title: 'Разработка и проверка',
        text: 'Предаваме работещи версии с преглед на кода, автоматизирани тестове и проверки на бизнес сценариите.',
      },
      {
        title: 'Внедряване и развитие',
        text: 'Внедряваме, предаваме кода и документацията и планираме поддръжката и следващите версии.',
      },
    ],
  },
  en: {
    kicker: 'Delivery',
    title: 'From architecture to production',
    intro: 'We take on complete products or individual modules, extend existing codebases and collaborate with internal engineering teams.',
    items: [
      {
        title: 'Technical discovery',
        text: 'We define business rules, dependencies, expected workloads and critical scenarios.',
      },
      {
        title: 'Architecture and scope',
        text: 'We define modules, data exchange, delivery stages and acceptance criteria.',
      },
      {
        title: 'Build and verify',
        text: 'We deliver working releases with code review, automated tests and checks against business scenarios.',
      },
      {
        title: 'Deploy and evolve',
        text: 'We deploy, hand over the code and documentation, and plan maintenance and future releases.',
      },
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
          <p className={shared.intro}>{copy.intro}</p>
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
