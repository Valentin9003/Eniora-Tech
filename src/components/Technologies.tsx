import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const stack = {
  bg: {
    kicker: 'Технологии',
    title: 'От интерфейс до внедряване',
    intro: 'Подбираме инструментите според продукта, интеграциите и натоварването.',
    layers: ['Интерфейс', 'Сървърна логика', 'Архитектура', 'Данни и съобщения', 'Инфраструктура'],
  },
  en: {
    kicker: 'Technology',
    title: 'From interface to deployment',
    intro: 'We choose tools around the product, its integrations and its workload.',
    layers: ['Frontend', 'Backend', 'Architecture', 'Data and messaging', 'Infrastructure'],
  },
}

const layers = [
  ['Vue', 'React', 'Angular', 'Vanilla JS', 'TypeScript'],
  ['.NET', 'ASP.NET Core', 'Node.js', 'REST API', 'Workers'],
  ['Microservices', 'DDD', 'Real-time'],
  ['SQL Server', 'PostgreSQL', 'RabbitMQ', 'Redis'],
  ['Linux', 'AWS', 'Docker', 'CI/CD'],
]

export function Technologies() {
  const { lang } = useI18n()
  const copy = stack[lang]
  return (
    <section id="technologies" className={shared.section} aria-labelledby="tech-heading">
      <div className={`container ${shared.spread} ${styles.layout}`}>
        <header className={shared.chapterHead} data-signal-ignore>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="tech-heading">{copy.title}</h2>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <dl data-signal-ignore className={`${shared.chapterBody} ${styles.layers}`}>
          {layers.map((technologies, index) => (
            <div key={technologies[0]}>
              <dt>{copy.layers[index]}</dt>
              <dd>
                <ul className={styles.names}>
                  {technologies.map(name => <li key={name}>{name}</li>)}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
