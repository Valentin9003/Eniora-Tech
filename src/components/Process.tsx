import { CelestialTargets } from './cinema/CelestialTargets'
import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Process.module.css'

const process = {
  bg: {
    kicker: 'Как работим',
    title: 'От идея до работеща система',
    items: [
      { title: 'Обхват', text: 'Уточняваме кой ще използва софтуера, какво трябва да може и как ще приемете първата версия.' },
      { title: 'Проектиране', text: 'Подреждаме данните, интерфейсите и връзките с другите системи. Преглеждате ключовите екрани преди разработката.' },
      { title: 'Разработка', text: 'Изграждаме функционалностите на етапи, свързваме външните услуги и проверяваме заедно реалните сценарии.' },
      { title: 'Пускане и поддръжка', text: 'Подготвяме средата, публикуваме системата и планираме следващите подобрения според начина, по който я използвате.' },
    ],
  },
  en: {
    kicker: 'Process',
    title: 'From idea to a working system',
    items: [
      { title: 'Scope', text: 'We identify who will use the software, what they need to do and how you will accept the first release.' },
      { title: 'Design', text: 'We map the data, interfaces and external connections. You review the key screens before development.' },
      { title: 'Development', text: 'We build in stages, connect external services and test the workflows you will rely on.' },
      { title: 'Launch and support', text: 'We prepare the environment, release the system and plan improvements around how your team uses it.' },
    ],
  },
}

export function Process() {
  const { lang } = useI18n()
  const copy = process[lang]
  return (
    <section id="process" className={shared.section} aria-labelledby="process-heading">
      <div className={`container ${shared.spread} ${shared.band}`}>
        <header className={shared.chapterHead}>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="process-heading">{copy.title}</h2>
        </header>
        <CelestialTargets className={shared.aperture} />
        <ol className={`${shared.chapterBody} ${styles.steps}`}>
          {copy.items.map((step, index) => (
            <li key={index}>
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
