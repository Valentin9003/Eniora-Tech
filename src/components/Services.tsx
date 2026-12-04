import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Services.module.css'

const services = {
  bg: {
    label: 'Експертиза',
    title: 'Продукти, платформи и интеграции',
    intro: 'Разработваме нови продукти и поемаме техническото развитие на съществуващи платформи. Обхватът включва приложенията, интеграциите, данните и AI функционалността.',
    more: 'Обхват и възможности',
    items: [
      {
        name: 'Софтуерни продукти и бизнес системи',
        summary: 'Разработваме уеб приложения в реално време и платформи със сложни бизнес правила. Финансови платформи, системи за управление на бизнеса, онлайн магазини и сайтове с оптимизация за търсачки.',
        details: [
          { title: 'Продуктова разработка', text: 'Интерактивни уеб приложения, клиентски и административни портали, API и сървърни услуги. Проектираме интерфейса и потребителското изживяване, с адаптивен дизайн и техническа оптимизация за търсачки (SEO). Разработваме и самостоятелни сайтове, включително с една страница.' },
          { title: 'Бизнес процеси и продуктови данни', text: 'Финансови и кредитни процеси, ERP функционалност и управление на продуктовите данни през целия жизнен цикъл. Моделираме бизнес правилата, правата за достъп, работните потоци и връзките между данните.' },
          { title: 'Електронна търговия', text: 'Каталози, продуктови варианти, наличности, цени, промоции, поръчки и електронни плащания, с отделни приложения за клиентите, администрацията и съдържанието.' },
        ],
      },
      {
        name: 'Интеграции, данни и автоматизация',
        summary: 'Свързваме ERP, банков и производствен софтуер, платежни услуги, касови апарати и индустриални принтери. Автоматизираме обмена на данни и печата на етикети с адаптивни шрифтове.',
        details: [
          { title: 'Системи и устройства', text: 'Роботизирана логистика, касови апарати и индустриални принтери. Интегрираме устройства с бизнес и производствени системи, включително автоматизиран печат на етикети с адаптивни шрифтове.' },
          { title: 'Обработка на данни', text: 'Извличане, преобразуване и синхронизация на данни, обработка на събития и продължителни фонови задачи. Разработваме автоматични обработчици, управляваме повторното изпълнение и проследяваме операциите между системите.' },
          { title: 'Бизнес интеграции', text: 'Интеграции със SAP Business One и други системи за управление на бизнеса, банкови и държавни услуги. Свързваме поръчки, наличности, финансови операции и планиране на доставки.' },
        ],
      },
      {
        name: 'AI и интелигентни приложения',
        summary: 'Вграждаме изкуствен интелект в продуктите: езикови модели, машинно обучение и автоматизирана обработка на данни. Свързваме ги с бизнес процесите и услугите на системата.',
        details: [
          { title: 'Езикови модели', text: 'OpenAI и Anthropic, конфигурируеми инструкции, пакетни заявки и поддържаеми интерфейси към доставчиците. Продуктово съдържание и преводи с контрол върху контекста и обработката.' },
          { title: 'Приложни процеси', text: 'Свързваме моделите с данните и услугите на продукта, управляваме фоновата обработка и добавяме проверки според риска на конкретната операция.' },
          { title: 'Amazon и машинно обучение', text: 'Интеграции с Amazon и внедряване на машинно обучение с Amazon Web Services (AWS). Свързваме моделите с приложния слой и съществуващите потоци от данни.' },
        ],
      },
    ],
  },
  en: {
    label: 'Expertise',
    title: 'Products, platforms and integrations',
    intro: 'We build new products and take on the engineering of existing platforms. Our scope spans applications, integrations, data and AI capabilities.',
    more: 'Scope and capabilities',
    items: [
      {
        name: 'Software products and enterprise systems',
        summary: 'We build real-time web applications and platforms with complex business rules. Financial platforms, business management systems, online stores and websites with search optimisation.',
        details: [
          { title: 'Product development', text: 'Interactive web applications, customer and administration portals, APIs and server-side services. We design the interface and user experience, with responsive layouts and technical search optimisation (SEO). We also build standalone websites, including single-page sites.' },
          { title: 'Business workflows and product data', text: 'Financial and lending workflows, ERP functionality and product data management throughout the product lifecycle. We model business rules, access permissions, workflows and data relationships.' },
          { title: 'E-commerce', text: 'Catalogues, product variants, inventory, pricing, promotions, orders and electronic payments, with separate customer, administration and content applications.' },
        ],
      },
      {
        name: 'Integrations, data and automation',
        summary: 'We connect ERP, banking and manufacturing software, payment services, cash registers and industrial printers. We automate data exchange and label printing with adaptive fonts.',
        details: [
          { title: 'Systems and devices', text: 'Robotic logistics, cash registers and industrial printers. We integrate devices with business and manufacturing systems, including automated label printing with adaptive fonts.' },
          { title: 'Data processing', text: 'Data extraction, transformation and synchronisation, event processing and long-running background tasks. We develop background workers, manage retries and trace operations across systems.' },
          { title: 'Business integrations', text: 'Integrations with SAP Business One and other business management systems, banking and government services. We connect orders, inventory, financial operations and supply chain planning.' },
        ],
      },
      {
        name: 'AI-enabled applications',
        summary: 'We embed artificial intelligence in products: language models, machine learning and automated data processing. We connect them to the system’s business workflows and services.',
        details: [
          { title: 'Language models', text: 'OpenAI and Anthropic, configurable prompts, batch requests and maintainable provider interfaces. Product content and translation workflows with control over context and processing.' },
          { title: 'Application workflows', text: 'We connect models to product data and services, manage background processing and add validation appropriate to the risk of each operation.' },
          { title: 'Amazon and machine learning', text: 'Amazon integrations and machine learning implementations using Amazon Web Services (AWS). We connect models to the application layer and existing data flows.' },
        ],
      },
    ],
  },
}

// The two short dashes share the actual geometry of the conductor. One
// paints the bright core, the other its longer, softer trail.
function Conductor({ path, delayed = false }: { path: string; delayed?: boolean }) {
  return (
    <g className={delayed ? styles.delayed : undefined}>
      <path d={path} className={styles.wire} />
      <path d={path} pathLength="100" className={`${styles.packet} ${styles.tail}`} />
      <path d={path} pathLength="100" className={styles.packet} />
    </g>
  )
}

function ServiceDiagram({ index }: { index: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className={`${styles.art} ${visible ? styles.exposed : ''}`} aria-hidden="true">
      <svg viewBox="0 0 280 120" focusable="false">
        {index === 0 && (
          <g transform="translate(140 60)">
            <g className={styles.backLayer}>
              <path className={styles.axis} d="M-110-30H93M-110 31H93M-66-45V45M56-45V45" />
              <path className={styles.fine} d="M-73-28v62h92" />
            </g>
            <g className={styles.objectLayer}>
              <rect className={styles.plate} x="-66" y="-35" width="112" height="65" rx="3" />
              <path className={styles.fine} d="M-66-22H46" />
              <path className={styles.browserDots} d="M-60-28h.1m4.8 0h.1m4.8 0h.1" />
              <path className={styles.fine} d="M-55-12h30m-30 5h41m-41 5h31" />
              <rect className={styles.fine} x="-54" y="7" width="21" height="12" rx="1" />
              <path className={styles.fine} d="M-25 8h24m-24 5h15" />
            </g>
            <g className={styles.foreLayer}>
              <rect className={styles.plate} x="18" y="-9" width="32" height="49" rx="3" />
              <path className={styles.fine} d="M28-5h12M24 0h20v13H24zM24 20h19m-19 5h14m-8 9h8" />
              <Conductor path="M-106 12h14l11-12h15" />
              <Conductor delayed path="M50 13h15l16-16h26" />
              <circle className={styles.light} cx="107" cy="-3" r="2.3" />
            </g>
          </g>
        )}
        {index === 1 && (
          <g transform="translate(140 65)">
            <defs>
              <linearGradient id="service-plate" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
                <stop stopColor="#81765b" /><stop offset="1" stopColor="#28231a" />
              </linearGradient>
            </defs>
            <g className={styles.backLayer}>
              <path className={styles.axis} d="M-81 7 0-31 81 7 0 46Z M0-49V48" />
              <path className={styles.plateBack} d="m-61 15 61-28 61 28-61 29Z" />
              <path className={styles.fine} d="m-61 19 61 29 61-29 M-61 15v4 M0 44v4 M61 15v4" />
            </g>
            <g className={styles.objectLayer}>
              <path className={styles.plate} d="m-61 1 61-28 61 28-61 29Z" />
              <path className={styles.fine} d="m-61 5 61 29 61-29" />
              <Conductor delayed path="M-108 17h20l23 11 16-7" />
            </g>
            <g className={styles.foreLayer}>
              <path fill="url(#service-plate)" d="m-61-15 61-28 61 28-61 29Z" />
              <path className={styles.fine} d="m-43-15 43-20 43 20-43 20Z m12 0 31-14 31 14-31 14Z" />
              <path className={styles.hairline} d="m-20-15 20-9 20 9-20 9Z M-31-28l61 28 M-31 0l62-29" />
              <Conductor path="M-108-31h23l23 16L0 14l61-29 17 9h24" />
              <circle className={styles.light} cx="61" cy="-15" r="1.9" />
              <path className={styles.spark} d="M-4 14h8m-4-4v8" />
            </g>
          </g>
        )}
        {index === 2 && (
          <g transform="translate(140 61)">
            <g className={styles.backLayer}>
              <path className={styles.axis} d="M-113 0h226 M0-47v94 M-103-39h35l23 23h26 M21 16h23l26 26h31" />
              <path className={styles.hairline} d="M-91-33h29l21 21h21 M-92 35h31l21-24h23 M20-12h23l22-21h28 M20 12h20l24 23h30" />
            </g>
            <g className={styles.objectLayer}>
              <Conductor path="M-92-29h28l20 20h30l14 9 16-7h26l23-22h29" />
              <Conductor delayed path="M-92 31h28l22-24h26l16-7 16 8h25l23 23h30" />
              {[[-92, -29], [-92, 31], [94, -29], [94, 31]].map(([x, y]) => (
                <g key={x + ':' + y} transform={`translate(${x} ${y})`}>
                  <circle className={styles.hairline} r="7.4" /><circle r="4.7" /><circle className={styles.light} r="1.8" />
                </g>
              ))}
            </g>
            <g className={styles.foreLayer}>
              <path className={styles.plate} d="m0-24 23 12v25L0 25l-23-12v-25Z" />
              <path className={styles.chipFace} d="m0-24 23 12L0 0l-23-12Z" />
              <path d="M0 0v25" />
              <path className={styles.fine} d="m0-18 12 6-12 6-12-6Z M-19-5l13 7v10 M6 3l13-7v5 M6 10l13-7" />
              <circle className={styles.light} cx="0" cy="-12" r="2" />
            </g>
          </g>
        )}
      </svg>
    </div>
  )
}

export function Services() {
  const { lang } = useI18n()
  const copy = services[lang]

  return (
    <section id="services" className={shared.section} aria-labelledby="services-heading">
      <div className={`container ${shared.spread} ${shared.band}`}>
        <header className={`${shared.chapterHead} ${styles.serviceHeading}`} data-signal-ignore>
          <div>
            <p className={shared.kicker}>{copy.label}</p>
            <h2 className={shared.title} id="services-heading">{copy.title}</h2>
          </div>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <div className={`${shared.chapterBody} ${styles.grid}`}>
          {copy.items.map((service, index) => (
            <article key={index} data-signal-ignore className={styles.card}>
              <ServiceDiagram index={index} />
              <div className={styles.body}>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <details className={styles.details}>
                  <summary aria-label={`${copy.more} · ${service.name}`}>{copy.more}<span aria-hidden="true" /></summary>
                  <div className={styles.detailCopy}>
                    {service.details.map(detail => (
                      <p key={detail.title}><strong>{detail.title}.</strong> {detail.text}</p>
                    ))}
                  </div>
                </details>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
