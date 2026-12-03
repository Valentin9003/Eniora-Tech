import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const stack = {
  bg: {
    kicker: 'Технологии',
    title: 'От интерфейса до инфраструктурата',
    intro: 'Избираме технологиите според задачата, средата и екипа, който ще поддържа системата.',
    layers: ['Интерфейси', 'Сървърна логика', 'Данни и съобщения', 'Инфраструктура'],
  },
  en: {
    kicker: 'Technology',
    title: 'From interface to infrastructure',
    intro: 'We choose technologies around the task, the environment and the team that will maintain the system.',
    layers: ['Interfaces', 'Application services', 'Data and messaging', 'Infrastructure'],
  },
}

const layers = [
  ['Blazor', 'Razor', 'React', 'Vue 3', 'Quasar', 'Angular', 'TypeScript'],
  ['.NET', 'ASP.NET Core', 'REST API'],
  ['SQL Server', 'PostgreSQL', 'RabbitMQ', 'Redis'],
  ['Docker', 'Kubernetes', 'CI/CD'],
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
