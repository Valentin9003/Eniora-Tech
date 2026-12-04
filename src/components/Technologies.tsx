import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const engineering = {
  bg: {
    kicker: 'Разработка',
    title: 'Архитектура. Код. Контрол.',
    intro: 'Поемаме техническата работа в цялата система. Знаете какво изграждаме, как работи и как може да се развива.',
    layers: [
      { title: 'Архитектура', text: 'Разделяме сложните процеси на ясни модули. Планираме данните, достъпа и работата при голямо натоварване.' },
      { title: 'Код по поръчка', text: 'Разработваме интерфейса, бизнес логиката и връзките с други системи. Кодът следва правилата на вашия бизнес.' },
      { title: 'Проверки', text: 'Тестваме функциите, интеграциите и натоварването. Предвиждаме как системата открива проблеми и се възстановява след тях.' },
      { title: 'Внедряване', text: 'Настройваме средата, публикуването и наблюдението. Предаваме изходния код и достъпите и уговаряме следващите стъпки.' },
    ],
  },
  en: {
    kicker: 'Engineering',
    title: 'Architecture. Code. Control.',
    intro: 'We handle the engineering across the whole system. You know what we are building, how it works and how it can evolve.',
    layers: [
      { title: 'Architecture', text: 'We break complex processes into clear modules. We plan the data, access rules and behaviour under heavy load.' },
      { title: 'Custom code', text: 'We develop the interface, business logic and connections to other systems. The code follows the rules of your business.' },
      { title: 'Testing', text: 'We test features, integrations and load. We design how the system detects problems and recovers from them.' },
      { title: 'Deployment', text: 'We configure the environment, releases and monitoring. We hand over source code and access, and agree on the next steps.' },
    ],
  },
}

export function Technologies() {
  const { lang } = useI18n()
  const copy = engineering[lang]
  return (
    <section id="technologies" className={shared.section} aria-labelledby="tech-heading">
      <div className={`container ${shared.spread} ${styles.layout}`}>
        <header className={shared.chapterHead} data-signal-ignore>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="tech-heading">{copy.title}</h2>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <dl data-signal-ignore className={`${shared.chapterBody} ${styles.layers}`}>
          {copy.layers.map(layer => (
            <div key={layer.title}>
              <dt>{layer.title}</dt>
              <dd>{layer.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
