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
    kicker: 'Инженерен опит',
    title: 'Разработки със сложна бизнес логика',
    intro: 'Валентин Стоев, основател на ENIORA TECH, има професионален опит с производствени платформи, финансов софтуер, ERP и продуктови системи. Тук са разработки от инженерните му роли и собствената платформа ENIORA.',
    tabs: 'Области на опит',
    from: 'Източник',
    to: 'Получател',
    focus: 'Фокус',
    example: 'Илюстративна схема за обмен на данни',
    steps: [
      {
        label: 'Индустрия',
        badge: 'Планиране и интеграции',
        title: 'Plex Supply Chain Planning',
        text: 'Разработка и развитие на Plex Supply Chain Planning в Innovative Lab. Продуктът е част от платформата Smart Manufacturing на Rockwell Automation.',
        points: [
          {
            title: 'Планиране и производство',
            text: 'Планиране на веригата за доставки, прогнози и производствени графици. Интеграция с роботизирана логистика.',
          },
          {
            title: 'Разпределени услуги и данни',
            text: 'Услуги, API и интерактивни уеб приложения. Синхронизация на корпоративни данни, ETL автоматизация и внедрявания в облачна и локална инфраструктура.',
          },
          {
            title: 'Допълнителен интеграционен опит',
            text: 'SAP Business One и други ERP системи, роботика OTTO, касови апарати и индустриални принтери с етикети, които се адаптират към продуктовите данни.',
          },
        ],
        from: 'ERP и производствени данни',
        to: 'Планиране и изпълнение',
      },
      {
        label: 'Финанси',
        badge: 'Правила и финансови процеси',
        title: 'Кредитиране и финансови интеграции',
        text: 'Разработка на корпоративна платформа за кредитиране в Data Solutions. Професионалният опит включва и интеграции с банков и държавен софтуер.',
        points: [
          {
            title: 'Кредитни заявления и бизнес правила',
            text: 'Работни процеси за кандидатстване, логика за обработка на заявленията и интерфейси, които отразяват данните и правилата на продукта.',
          },
          {
            title: 'API, данни и потребителски интерфейси',
            text: 'Реализация и поддръжка на .NET / ASP.NET Core услуги, интеграции и SQL логика за финансови процеси. Разработка на приложни модули в React.',
          },
          {
            title: 'Банкови и държавни интеграции',
            text: 'Интеграции с банков софтуер, Националната агенция за приходите (НАП) и Националния осигурителен институт (НОИ).',
          },
        ],
        from: 'Заявление и данни',
        to: 'Правила и свързани системи',
      },
      {
        label: 'Продукти',
        badge: 'ERP и продуктови платформи',
        title: 'ERP, PLM и собствена продуктова разработка',
        text: 'Опит със системи за управление на бизнеса, жизнения цикъл на продукта и продуктови данни. Архитектура и разработка на собствена модулна платформа за електронна търговия.',
        points: [
          {
            title: 'Корпоративни системи',
            text: 'ERP разработка в A1, PLM в Inensia и дигитализация на данни за строителни продукти в CoBuilder. Бизнес интеграции, уеб интерфейси, SQL и търсене.',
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
        ],
        from: 'Поръчка или промяна',
        to: 'Обработка на събитие',
      },
    ],
  },
  en: {
    kicker: 'Engineering experience',
    title: 'Software with complex business logic',
    intro: 'Valentin Stoev, founder of ENIORA TECH, has professional experience across manufacturing platforms, financial software, ERP and product systems. These examples come from his engineering roles and his own ENIORA platform.',
    tabs: 'Areas of experience',
    from: 'Source',
    to: 'Recipient',
    focus: 'Focus',
    example: 'Illustrative data flow',
    steps: [
      {
        label: 'Industry',
        badge: 'Planning and integration',
        title: 'Plex Supply Chain Planning',
        text: 'Development and enhancement of Plex Supply Chain Planning at Innovative Lab. The product is part of Rockwell Automation’s Smart Manufacturing platform.',
        points: [
          {
            title: 'Planning and manufacturing',
            text: 'Supply chain planning, forecasting and production scheduling. Integration with robotic logistics.',
          },
          {
            title: 'Distributed services and data',
            text: 'Services, APIs and interactive web applications. Enterprise data synchronization, ETL automation, and deployments in cloud and on premises environments.',
          },
          {
            title: 'Further integration experience',
            text: 'SAP Business One and other ERP systems, OTTO robotics, fiscal devices and industrial printers with labels that adapt to product data.',
          },
        ],
        from: 'ERP and production data',
        to: 'Planning and execution',
      },
      {
        label: 'Finance',
        badge: 'Rules and financial workflows',
        title: 'Lending and financial integrations',
        text: 'Development of an enterprise lending platform at Data Solutions. Professional experience also includes banking and government software integrations.',
        points: [
          {
            title: 'Credit applications and business rules',
            text: 'Application workflows, processing logic and user interfaces that reflect the product’s data and business rules.',
          },
          {
            title: 'APIs, data and user interfaces',
            text: 'Implementation and maintenance of .NET / ASP.NET Core services, integrations and SQL logic for financial workflows. Application modules built in React.',
          },
          {
            title: 'Banking and government integrations',
            text: 'Integrations with banking software, Bulgaria’s National Revenue Agency (NRA) and National Social Security Institute (NSSI).',
          },
        ],
        from: 'Application and data',
        to: 'Rules and connected systems',
      },
      {
        label: 'Products',
        badge: 'ERP and product platforms',
        title: 'ERP, PLM and independent product development',
        text: 'Experience with enterprise resource planning, product lifecycle management and product data systems. Architecture and development of an independent modular ecommerce platform.',
        points: [
          {
            title: 'Enterprise systems',
            text: 'ERP development at A1, PLM at Inensia and construction product data digitization at CoBuilder. Business integrations, web interfaces, SQL and search.',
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
