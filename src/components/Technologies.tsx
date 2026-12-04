import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const engineering = {
  bg: {
    kicker: 'Архитектура и реализация',
    title: 'Архитектура на сложни системи',
    intro: 'Проектираме как работи цялата система: бизнес правила, данни, услуги, интерфейси и инфраструктура. Пишем и развиваме кода с контрол върху зависимостите, производителността и поведението при отказ.',
    aiTitle: 'AI в инженерния процес',
    aiText: 'Използваме AI в анализа, реализацията, рефакторирането и тестовете. Архитектурата, прегледът на кода, сигурността и качеството остават наша отговорност.',
    layers: [
      {
        title: 'Бизнес логика и архитектура',
        text: 'Проектираме границите между модулите, отговорността за данните и обмена между услугите. Архитектурата отчита сложните бизнес правила, натоварването и бъдещото развитие.',
        more: 'Архитектурни решения',
        detail: 'Domain-Driven Design, Clean Architecture и CQRS. Модулни и микросървисни решения с ясна отговорност за данните, API и транзакциите. Определяме кои процеси изискват незабавна съгласуваност и къде е подходящ асинхронен обмен.',
      },
      {
        title: 'Реално време и фонови процеси',
        text: 'Изграждаме системи в реално време, обработка на събития и продължителни фонови задачи. Контролираме последователността, повторните изпълнения и възстановяването при прекъсване.',
        more: 'Съобщения и възстановяване',
        detail: 'RabbitMQ, фонови workers, outbox/inbox и идемпотентност. Управляваме дублирани събития, временно недостъпни услуги и частично изпълнени операции, като отчитаме съгласуваността между системите.',
      },
      {
        title: 'Качество и диагностика',
        text: 'Проверяваме бизнес правилата, интеграциите, достъпа и поведението при голямо натоварване. Предвиждаме диагностика още при проектирането.',
        more: 'Тестове и наблюдение',
        detail: 'Автоматизирани тестове, интеграционни сценарии, проверки при натоварване и преглед на сигурността. Структурирани логове, метрики и проследяване на операциите подпомагат анализа на проблеми в реална среда.',
      },
      {
        title: 'Внедряване и развитие',
        text: 'Подготвяме Linux сървъри и облачни среди. Автоматизираме публикуването, миграциите на данни и наблюдението и развиваме съществуващите системи.',
        more: 'Инфраструктура и модернизация',
        detail: 'Linux, контейнери и CI/CD за облачни и локални среди, включително Azure и AWS. Планираме миграции, обновления, интеграции със съществуващ код и наблюдение след внедряването.',
      },
    ],
  },
  en: {
    kicker: 'Architecture and implementation',
    title: 'Architecture for complex systems',
    intro: 'We design how the whole system works: business rules, data, services, interfaces and infrastructure. We write and evolve the code with control over dependencies, performance and failure behaviour.',
    aiTitle: 'AI in the engineering process',
    aiText: 'We use AI in analysis, implementation, refactoring and testing. Architecture, code review, security and quality remain our responsibility.',
    layers: [
      {
        title: 'Business logic and architecture',
        text: 'We design module boundaries, data ownership and communication between services. The architecture accounts for complex business rules, workloads and future development.',
        more: 'Architectural decisions',
        detail: 'Domain-Driven Design, Clean Architecture and CQRS. Modular and microservice designs with clear ownership of data, APIs and transactions. We determine which workflows need immediate consistency and where asynchronous communication is appropriate.',
      },
      {
        title: 'Real-time and background processing',
        text: 'We build real-time systems, event processing and long-running background tasks. We control ordering, retries and recovery from interruption.',
        more: 'Messaging and recovery',
        detail: 'RabbitMQ, background workers, outbox/inbox and idempotency. We handle duplicate events, temporarily unavailable services and partially completed operations, accounting for consistency across systems.',
      },
      {
        title: 'Quality and diagnostics',
        text: 'We verify business rules, integrations, access control and behaviour under heavy load. Diagnostics are part of the design from the start.',
        more: 'Testing and observability',
        detail: 'Automated tests, integration scenarios, load testing and security review. Structured logs, metrics and operation tracing support the investigation of problems in production.',
      },
      {
        title: 'Deployment and evolution',
        text: 'We configure Linux servers and cloud environments. We automate releases, data migrations and monitoring, and develop existing systems.',
        more: 'Infrastructure and modernisation',
        detail: 'Linux, containers and CI/CD for cloud and on-premises environments, including Azure and AWS. We plan migrations, upgrades, integration with existing code and monitoring after deployment.',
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
                <details className={styles.technical}>
                  <summary>{layer.more}</summary>
                  <p>{layer.detail}</p>
                </details>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
