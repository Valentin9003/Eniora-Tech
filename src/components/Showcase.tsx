import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import { IconCart, IconIntegration, IconStore } from './icons'
import shared from './StudioSections.module.css'
import styles from './Showcase.module.css'

type ExperiencePoint = {
  title: string
  text: string
  status?: string
}

type ExperienceCopy = {
  kicker: string
  title: string
  intro: string
  tabs: string
  from: string
  to: string
  focus: string
  example: string
  steps: Array<{
    label: string
    badge: string
    title: string
    text: string
    points: ExperiencePoint[]
    from: string
    to: string
  }>
}

const experience: Record<'bg' | 'en', ExperienceCopy> = {
  bg: {
    kicker: 'Нашият опит',
    title: 'Разработки със сложна бизнес логика',
    intro: 'В ENIORA разработваме софтуер за производство, финанси, управление на бизнеса и работа в реално време. Нашият опит обхваща сложни корпоративни системи, специализирани интеграции и собствени продукти.',
    tabs: 'Области на опит',
    from: 'Източник',
    to: 'Получател',
    focus: 'Фокус',
    example: 'Илюстративна схема за обмен на данни',
    steps: [
      {
        label: 'Индустрия',
        badge: 'Планиране и интеграции',
        title: 'Планиране на доставки и производство',
        text: 'Имаме практически опит в разработката и развитието на Plex Supply Chain Planning, част от платформата Smart Manufacturing на Rockwell Automation.',
        points: [
          {
            title: 'Планиране и производство',
            text: 'Планиране на веригата за доставки, прогнози и производствени графици. Интеграция с роботизирана логистика.',
          },
          {
            title: 'Разпределени услуги и данни',
            text: 'Сървърни услуги и интерактивни уеб приложения. Автоматизирано извличане, преобразуване и синхронизация на корпоративни данни. Внедрявания в облачна и локална инфраструктура.',
          },
          {
            title: 'Свързване на бизнес системи',
            text: 'Интеграционният ни опит включва SAP Business One и други системи за управление на бизнеса (ERP).',
          },
          {
            title: 'Хардуер и автоматизация',
            text: 'Интеграции с роботика OTTO, касови апарати и индустриални принтери с адаптивни шрифтове и етикети.',
          },
        ],
        from: 'Бизнес и производствени данни',
        to: 'Планиране и изпълнение',
      },
      {
        label: 'Финанси',
        badge: 'Правила и финансови процеси',
        title: 'Кредитни процеси и банкови интеграции',
        text: 'Опитът ни включва разработка на корпоративен софтуер за кредитиране и интеграции с банкови и държавни системи.',
        points: [
          {
            title: 'Кредитни заявления и бизнес правила',
            text: 'Процеси за подаване и обработка на кредитни заявления, бизнес правила и интерфейси, свързани с данните по заявленията.',
          },
          {
            title: 'API, данни и потребителски интерфейси',
            text: 'Реализация и поддръжка на .NET / ASP.NET Core услуги, интеграции и SQL логика за финансови процеси. Разработка на приложни модули в React.',
          },
          {
            title: 'Банкови и държавни интеграции',
            text: 'Интеграции с банков софтуер, Националната агенция за приходите (НАП) и Националния осигурителен институт (НОИ).',
          },
          {
            title: 'Електронни плащания',
            text: 'Интеграции за електронни плащания, свързани с логиката и работните процеси на приложението.',
          },
        ],
        from: 'Заявление и данни',
        to: 'Правила и свързани системи',
      },
      {
        label: 'Продукти',
        badge: 'Бизнес и продуктови данни',
        title: 'Бизнес системи, продуктови данни и търговия',
        text: 'Разработваме системи за управление на бизнеса, продуктовите процеси и данните. Проектираме и изграждаме собствена модулна платформа за електронна търговия.',
        points: [
          {
            title: 'Корпоративни системи',
            text: 'Имаме опит със системи за управление на бизнеса и жизнения цикъл на продуктите. Дигитализираме и структурираме специализирани продуктови данни, включително за строителни продукти.',
          },
          {
            title: 'ENIORA Ecommerce',
            status: 'СОБСТВЕН ПРОДУКТ В РАЗРАБОТКА',
            text: '.NET микросървиси с DDD и Clean Architecture. Отделни приложения за магазина, администрацията и съдържанието.',
          },
          {
            title: 'Моделиране на бизнес областите',
            text: 'Каталог, продуктови варианти, наличности, цени, промоции и поръчки с ясно разделени модели и отговорности.',
          },
          {
            title: 'Обработка на събития и AI',
            text: 'RabbitMQ, фонови задачи и outbox / inbox за надеждна комуникация. Интеграции с OpenAI и Anthropic за пакетен превод на каталога.',
          },
          {
            title: 'Онлайн магазини и сайт за свещи',
            text: 'Разработваме онлайн магазини и собствен сайт за свещи и подаръци. Работим върху продуктовото представяне, удобството при покупка, мобилните интерфейси и техническата оптимизация за търсачки.',
          },
        ],
        from: 'Поръчка или промяна',
        to: 'Обработка на събитие',
      },
    ],
  },
  en: {
    kicker: 'Our experience',
    title: 'Software with complex business logic',
    intro: 'At ENIORA, we develop software for manufacturing, finance, business operations and real-time applications. Our experience spans complex enterprise systems, specialised integrations and our own products.',
    tabs: 'Areas of experience',
    from: 'Source',
    to: 'Recipient',
    focus: 'Focus',
    example: 'Illustrative data flow',
    steps: [
      {
        label: 'Industry',
        badge: 'Planning and integration',
        title: 'Supply chain and production planning',
        text: 'We have hands-on experience developing and enhancing Plex Supply Chain Planning, part of Rockwell Automation’s Smart Manufacturing platform.',
        points: [
          {
            title: 'Planning and manufacturing',
            text: 'Supply chain planning, forecasting and production scheduling. Integration with robotic logistics.',
          },
          {
            title: 'Distributed services and data',
            text: 'Server services and interactive web applications. Automated extraction, transformation and synchronisation of enterprise data. Deployments in the cloud and on premises.',
          },
          {
            title: 'Business system integrations',
            text: 'Our integration experience includes SAP Business One and other ERP platforms for managing business operations.',
          },
          {
            title: 'Hardware and automation',
            text: 'Integrations with OTTO robotics, cash registers and industrial printers with adaptive fonts and labels.',
          },
        ],
        from: 'Business and production data',
        to: 'Planning and execution',
      },
      {
        label: 'Finance',
        badge: 'Rules and financial workflows',
        title: 'Credit workflows and banking integrations',
        text: 'Our experience includes enterprise lending software development and integrations with banking and government systems.',
        points: [
          {
            title: 'Credit applications and business rules',
            text: 'Workflows for submitting and processing credit applications, business rules and interfaces connected to application data.',
          },
          {
            title: 'APIs, data and user interfaces',
            text: 'Implementation and maintenance of .NET / ASP.NET Core services, integrations and SQL logic for financial workflows. Application modules built in React.',
          },
          {
            title: 'Banking and government integrations',
            text: 'Integrations with banking software, Bulgaria’s National Revenue Agency (NRA) and National Social Security Institute (NSSI).',
          },
          {
            title: 'Electronic payments',
            text: 'Integration of electronic payments with application logic and business workflows.',
          },
        ],
        from: 'Application and data',
        to: 'Rules and connected systems',
      },
      {
        label: 'Products',
        badge: 'Business and product data',
        title: 'Enterprise systems, product data and commerce',
        text: 'We develop systems for managing business operations, product workflows and data. We also design and build our own modular ecommerce platform.',
        points: [
          {
            title: 'Enterprise systems',
            text: 'We have experience with business management and product lifecycle systems. We digitise and structure specialised product data, including construction product information.',
          },
          {
            title: 'ENIORA Ecommerce',
            status: 'OWN PRODUCT IN DEVELOPMENT',
            text: '.NET microservices with DDD and Clean Architecture. Separate storefront, administration and content applications.',
          },
          {
            title: 'Business domain modeling',
            text: 'Catalog, product variants, inventory, pricing, promotions and orders with distinct domain models and responsibilities.',
          },
          {
            title: 'Event processing and AI',
            text: 'RabbitMQ, background processing and outbox / inbox patterns for reliable communication. OpenAI and Anthropic integrations for catalog translation in batches.',
          },
          {
            title: 'Online stores and a candle website',
            text: 'We develop online stores and our own candle and gift website. We work on product presentation, the purchasing experience, mobile interfaces and technical search optimisation.',
          },
        ],
        from: 'Order or change',
        to: 'Event processing',
      },
    ],
  },
}

const areas = ['industry', 'finance', 'products']
const icons = [IconStore, IconIntegration, IconCart]

function EventTrace() {
  const conductor = 'M10 29H115C154 29 160 10 195 10H302C333 10 343 29 378 29H490'
  return (
    <svg className={styles.trace} viewBox="0 0 500 52" aria-hidden="true" focusable="false">
      <path className={styles.channel} d="M10 29H490" />
      <path className={styles.fiber} d="M10 29H96C155 29 158 5 198 5H306C343 5 345 29 395 29H490" />
      <path className={styles.fiber} d="M10 29H126C161 29 169 16 204 16H297C332 16 339 29 371 29H490" />
      <path className={styles.conductor} d={conductor} />
      <path className={`${styles.pulse} ${styles.wake}`} pathLength="100" d={conductor} />
      <path className={styles.pulse} pathLength="100" d={conductor} />
      <g className={styles.terminal} transform="translate(10 29)">
        <circle r="6.4" /><circle r="2.5" />
      </g>
      <g className={styles.terminal} transform="translate(490 29)">
        <circle r="6.4" /><circle r="2.5" />
        <circle className={styles.received} r="6.4" />
      </g>
    </svg>
  )
}

export function Showcase() {
  const { lang } = useI18n()
  const copy = experience[lang]
  const [selected, setSelected] = useState(0)
  const { ref: consoleRef, visible } = useReveal<HTMLDivElement>()
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = copy.steps.length - 1
    const next: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (!Object.prototype.hasOwnProperty.call(next, event.key)) return
    event.preventDefault()
    setSelected(next[event.key])
    refs.current[next[event.key]]?.focus()
  }

  return (
    <section id="work" className={shared.section} aria-labelledby="work-heading">
      <div className={`container ${shared.spread}`}>
        <header className={shared.chapterHead} data-signal-ignore>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="work-heading">{copy.title}</h2>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <div ref={consoleRef} data-signal-ignore className={`${shared.chapterBody} ${styles.console} ${visible ? styles.online : ''}`}>
          <div
            role="tablist"
            aria-label={copy.tabs}
            className={styles.tabs}
            style={{ '--active-step': selected, '--step-count': copy.steps.length } as CSSProperties}
          >
            {copy.steps.map((step, index) => {
              const Icon = icons[index]
              return (
                <button
                  type="button"
                  role="tab"
                  id={`experience-tab-${index}`}
                  key={areas[index]}
                  aria-selected={selected === index}
                  aria-controls={`experience-panel-${index}`}
                  tabIndex={selected === index ? 0 : -1}
                  ref={(button) => { refs.current[index] = button }}
                  onClick={() => setSelected(index)}
                  onKeyDown={(event) => onTabKey(event, index)}
                >
                  <Icon aria-hidden="true" width={19} height={19} />
                  {step.label}
                </button>
              )
            })}
          </div>
          {copy.steps.map((step, index) => (
            <div
              key={areas[index]}
              id={`experience-panel-${index}`}
              role="tabpanel"
              aria-labelledby={`experience-tab-${index}`}
              hidden={selected !== index}
              tabIndex={0}
              className={styles.panel}
            >
              <div className={styles.signal}>
                <span>{copy.focus}</span>
                <code>{step.badge}</code>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <ul className={styles.evidence}>
                {step.points.map((point) => (
                  <li key={point.title}>
                    <h4>{point.title}</h4>
                    {point.status && <span className={styles.evidenceStatus}>{point.status}</span>}
                    <p>{point.text}</p>
                  </li>
                ))}
              </ul>
              <div className={styles.route}>
                <div className={styles.signal}><span>{copy.example}</span></div>
                <EventTrace />
                <dl>
                  <div><dt>{copy.from}</dt><dd>{step.from}</dd></div>
                  <div><dt>{copy.to}</dt><dd>{step.to}</dd></div>
                </dl>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
