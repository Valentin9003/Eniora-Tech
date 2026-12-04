import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Process.module.css'

const process = {
  bg: {
    kicker: 'Подход',
    title: 'От архитектурата до внедряването',
    intro: 'Цял продукт или конкретен слой от системата. Изграждаме самостоятелно, развиваме съществуващ код и работим съвместно с вътрешни технически екипи.',
    items: [
      {
        title: 'Технически анализ',
        text: 'Бизнес правила, съществуващ код, данни и зависимости. Уточняваме критичните сценарии, натоварването и ограниченията, преди да изберем решение.',
      },
      {
        title: 'Архитектура и обхват',
        text: 'Модули, модел на данните и договори между услугите. Описваме техническите решения, рисковете, етапите и критериите за приемане.',
      },
      {
        title: 'Разработка и проверка',
        text: 'Интерфейси, услуги и интеграции в работещи версии. Промените минават през преглед на кода, автоматизирани тестове и проверки на бизнес сценариите.',
      },
      {
        title: 'Внедряване и развитие',
        text: 'CI/CD, миграции и наблюдение в целевата среда. Предаваме изходния код и техническата документация и планираме следващите версии.',
      },
    ],
  },
  en: {
    kicker: 'Delivery',
    title: 'From architecture to production',
    intro: 'A complete product or a specific part of the system. We build independently, extend existing codebases and collaborate with internal engineering teams.',
    items: [
      {
        title: 'Technical discovery',
        text: 'Business rules, existing code, data and dependencies. We establish critical scenarios, workload requirements and constraints before choosing an approach.',
      },
      {
        title: 'Architecture and scope',
        text: 'Modules, data models and service contracts. We document technical decisions, risks, delivery stages and acceptance criteria.',
      },
      {
        title: 'Build and verify',
        text: 'Interfaces, services and integrations delivered in working increments. Changes go through code review, automated tests and checks against business scenarios.',
      },
      {
        title: 'Deploy and evolve',
        text: 'CI/CD, migrations and monitoring in the target environment. We hand over source code and technical documentation and plan subsequent releases.',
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
