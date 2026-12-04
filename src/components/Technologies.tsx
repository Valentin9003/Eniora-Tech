import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const engineering = {
  bg: {
    kicker: 'Архитектура и реализация',
    title: 'Архитектура на сложни системи',
    intro: 'Проектираме архитектурата, пишем кода и поемаме внедряването. От бизнес логиката и данните до производителността, сигурността и работата в реална среда.',
    aiTitle: 'AI чатове и интеграции',
    aiText: 'Внедряваме AI чатове и асистенти в сайтове, приложения и бизнес системи. Свързваме езикови модели и AI услуги с вашите данни и процеси за обработка на информация и автоматизация.',
    layers: [
      {
        title: 'Бизнес логика и архитектура',
        text: 'Моделираме архитектурата около бизнес процесите (Domain-Driven Design). Определяме границите на модулите или микросървисите, отговорностите за данните и приложните интерфейси (API).',
      },
      {
        title: 'Данни в реално време и фонови задачи',
        text: 'Разработваме приложения, които отразяват промените в данните в реално време и изпълняват продължителните задачи във фонов режим. При обработката на събития предвиждаме повторни опити при временни грешки и проверки срещу дублирани действия.',
      },
      {
        title: 'Качество и диагностика',
        text: 'Проверяваме бизнес правилата, интеграциите, сигурността и поведението при натоварване с автоматизирани тестове. Добавяме логове, метрики и проследяване, за да откриваме и анализираме проблеми в работещата система.',
      },
      {
        title: 'Внедряване и развитие',
        text: 'Внедряваме в Linux, AWS, Azure и локална инфраструктура. Автоматизираме публикуването и миграциите, следим работата на системата и планираме обновленията според зависимостите и риска.',
      },
    ],
  },
  en: {
    kicker: 'Architecture and implementation',
    title: 'Architecture for complex systems',
    intro: 'We design the architecture, write the code and deliver to production. Business logic, data, performance and security are part of the same responsibility.',
    aiTitle: 'AI chatbots and integrations',
    aiText: 'We embed AI chatbots and assistants into websites, applications and business systems. We connect language models and AI services to your data and workflows for information processing and automation.',
    layers: [
      {
        title: 'Business logic and architecture',
        text: 'We design around business processes using Domain-Driven Design. We define module or microservice boundaries, responsibility for data and the application interfaces (APIs) connecting the system.',
      },
      {
        title: 'Real-time data and background tasks',
        text: 'We build applications that reflect data changes in real time and run long-running tasks in the background. Event processing includes retries for transient failures and safeguards against duplicate actions.',
      },
      {
        title: 'Quality and diagnostics',
        text: 'We use automated tests to verify business rules, integrations, security and behaviour under load. Logs, metrics and tracing help us identify and investigate problems in production.',
      },
      {
        title: 'Deployment and evolution',
        text: 'We deploy to Linux, AWS, Azure and on-premises environments. We automate releases and migrations, monitor the running system and plan upgrades around dependencies and operational risk.',
      },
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
          <div className={styles.aiNote}>
            <h3>{copy.aiTitle}</h3>
            <p>{copy.aiText}</p>
          </div>
        </header>
        <dl data-signal-ignore className={`${shared.chapterBody} ${styles.layers}`}>
          {copy.layers.map(layer => (
            <div key={layer.title}>
              <dt>{layer.title}</dt>
              <dd>
                <p>{layer.text}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
