import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Technologies.module.css'

const engineering = {
  bg: {
    kicker: 'Архитектура и реализация',
    title: 'Инженеринг на сложни системи',
    intro: 'Бизнес модели, транзакции, разпределена обработка и инфраструктура. Поемаме решенията в архитектурата и тяхната реализация, с контрол върху зависимостите и поведението на системата.',
    aiTitle: 'AI в инженерния процес',
    aiText: 'Използваме AI в анализа, реализацията, рефакторирането и тестовете. Архитектурата, прегледът на кода, сигурността и качеството остават наша отговорност.',
    layers: [
      {
        title: 'Домейн и архитектура',
        text: 'Моделираме бизнес правилата, границите на модулите и договорите между услугите. Избираме структурата според зависимостите и натоварването.',
        more: 'Архитектурни решения',
        detail: 'Domain-Driven Design, Clean Architecture и CQRS. Модулни и микросървисни решения с ясна отговорност за данните, API и транзакциите. Определяме кои процеси изискват незабавна съгласуваност и къде е подходящ асинхронен обмен.',
      },
      {
        title: 'Разпределени процеси',
        text: 'Проектираме обмена на събития и фоновата обработка с проследяване на операциите, контролирани повторения и възстановяване при отказ.',
        more: 'Съобщения и възстановяване',
        detail: 'RabbitMQ, фонови workers, outbox/inbox и идемпотентност. Управляваме дублирани събития, временно недостъпни услуги и частично изпълнени операции, като отчитаме съгласуваността между системите.',
      },
      {
        title: 'Качество и диагностика',
        text: 'Проверяваме бизнес правилата, интеграциите, достъпа и поведението под товар. Предвиждаме диагностика още при проектирането.',
        more: 'Тестове и наблюдение',
        detail: 'Автоматизирани тестове, интеграционни сценарии, проверки при натоварване и преглед на сигурността. Структурирани логове, метрики и проследяване на операциите подпомагат анализа на проблеми в реална среда.',
      },
      {
        title: 'Внедряване и развитие',
        text: 'Подготвяме средата, автоматизираме внедряването и развиваме съществуващия софтуер с контрол върху промените.',
        more: 'Инфраструктура и модернизация',
        detail: 'Linux, контейнери и CI/CD за облачни и локални среди, включително Azure и AWS. Планираме миграции, обновления, интеграции със съществуващ код и наблюдение след внедряването.',
      },
    ],
  },
  en: {
    kicker: 'Architecture and implementation',
    title: 'Engineering complex systems',
    intro: 'Domain models, transactions, distributed processing and infrastructure. We own architectural decisions and their implementation, with control over dependencies and system behaviour.',
    aiTitle: 'AI in the engineering process',
    aiText: 'We use AI in analysis, implementation, refactoring and testing. Architecture, code review, security and quality remain our responsibility.',
    layers: [
      {
        title: 'Domain and architecture',
        text: 'We model business rules, module boundaries and service contracts. Dependencies and load shape the structure we choose.',
        more: 'Architectural decisions',
        detail: 'Domain-Driven Design, Clean Architecture and CQRS. Modular and microservice designs with clear ownership of data, APIs and transactions. We determine which workflows need immediate consistency and where asynchronous communication is appropriate.',
      },
      {
        title: 'Distributed workflows',
        text: 'We design event exchange and background processing with operation tracing, controlled retries and recovery from failure.',
        more: 'Messaging and recovery',
        detail: 'RabbitMQ, background workers, outbox/inbox and idempotency. We handle duplicate events, temporarily unavailable services and partially completed operations, accounting for consistency across systems.',
      },
      {
        title: 'Quality and diagnostics',
        text: 'We verify business rules, integrations, access control and behaviour under load. Diagnostics are part of the design from the start.',
        more: 'Testing and observability',
        detail: 'Automated tests, integration scenarios, load testing and security review. Structured logs, metrics and operation tracing support the investigation of problems in production.',
      },
      {
        title: 'Deployment and evolution',
        text: 'We prepare infrastructure, automate deployment and develop existing software with control over changes.',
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
