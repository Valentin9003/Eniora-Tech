import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Process.module.css'

const process = {
  bg: {
    kicker: 'Как работим',
    title: 'Знаете какво следва',
    items: [
      { title: 'Разбираме задачата', text: 'Как работите, къде е проблемът и какво трябва да се промени. Започваме от вашия процес.' },
      { title: 'Уговаряме плана', text: 'Уточняваме функциите, етапите, бюджета и критериите, по които приемате работата.' },
      { title: 'Показваме напредъка', text: 'Получавате работещи версии на етапи. Проверяваме ги с реални сценарии и обсъждаме обратната ви връзка.' },
      { title: 'Пускаме и развиваме', text: 'Подготвяме реалната среда, внедряваме системата и уговаряме поддръжката и следващите подобрения.' },
    ],
  },
  en: {
    kicker: 'How we work',
    title: 'You know what comes next',
    items: [
      { title: 'Understand the task', text: 'How you work, where the problem is and what needs to change. We start with your process.' },
      { title: 'Agree on the plan', text: 'We define the features, stages, budget and criteria you will use to accept the work.' },
      { title: 'Show the progress', text: 'You receive working versions in stages. We check real scenarios and discuss your feedback.' },
      { title: 'Launch and develop', text: 'We prepare the production environment, deploy the system and agree on support and further improvements.' },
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
