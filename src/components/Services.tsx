import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Services.module.css'

const services = {
  bg: {
    label: 'Експертиза',
    title: 'От уеб продукт до корпоративна система',
    intro: 'Архитектура, код, интерфейси и внедряване. Поемаме целия продукт или конкретната сложна част от него.',
    items: [
      {
        name: 'Продукти и бизнес системи',
        summary: 'Разработваме сайтове, онлайн магазини и корпоративни платформи със сложни бизнес правила.',
        capabilities: [
          'Приложения в реално време, клиентски и административни портали.',
          'Финансов софтуер, кредитни процеси и управление на продуктови данни.',
          'Електронни плащания, дизайн на интерфейси (UI/UX) и оптимизация за търсачки (SEO).',
        ],
      },
      {
        name: 'Интеграции и индустриален софтуер',
        summary: 'Свързваме системи, процеси и устройства. Разработваме софтуер за планиране на веригата за доставки, прогнози и производствени графици.',
        capabilities: [
          'Обмен и синхронизация на данни с ERP системи, банкови системи и държавни институции.',
          'Интеграции с роботизирани логистични системи и касови апарати.',
          'Индустриални принтери и печат на етикети с адаптивни шрифтове.',
        ],
      },
      {
        name: 'AI и автоматизация',
        summary: 'Вграждаме изкуствен интелект в продуктите и го свързваме с данните и процесите на бизнеса.',
        capabilities: [
          'Езикови модели за обработка и превод на съдържание.',
          'Интеграции с Amazon и машинно обучение с облачните услуги на AWS.',
          'Автоматизирани потоци и фонови задачи с контрол и проверки.',
        ],
      },
      {
        name: 'Оптимизация за търсачки (SEO)',
        summary: 'Оптимизираме сайтове и онлайн магазини за търсачките: от техническата основа до структурата и съдържанието.',
        capabilities: [
          'Технически SEO одит, индексиране, скорост на зареждане и работа на мобилни устройства.',
          'Проучване на ключови думи, заглавия, описания и структура на страниците.',
          'Структурирани данни, вътрешни връзки и проследяване в Google Search Console.',
        ],
      },
    ],
  },
  en: {
    label: 'Expertise',
    title: 'From web products to enterprise systems',
    intro: 'Architecture, code, interfaces and deployment. We take on the complete product or a specific complex part of it.',
    items: [
      {
        name: 'Products and enterprise systems',
        summary: 'We build websites, online stores and enterprise platforms with complex business rules.',
        capabilities: [
          'Real-time applications, customer and administration portals.',
          'Financial software, lending workflows and product data management.',
          'Electronic payments, interface design (UI/UX) and search optimisation (SEO).',
        ],
      },
      {
        name: 'Integrations and industrial software',
        summary: 'We connect systems, processes and devices. We develop supply chain planning, forecasting and production scheduling software.',
        capabilities: [
          'Data exchange and synchronisation with ERP systems, banking systems and government institutions.',
          'Integrations with robotic logistics systems and cash registers.',
          'Industrial printers and label printing with adaptive fonts.',
        ],
      },
      {
        name: 'AI and automation',
        summary: 'We embed artificial intelligence in products and connect it to business data and workflows.',
        capabilities: [
          'Language models for content processing and translation.',
          'Amazon integrations and machine learning with AWS cloud services.',
          'Automated workflows and background processing with validation and control.',
        ],
      },
      {
        name: 'Search engine optimisation (SEO)',
        summary: 'We optimise websites and online stores for search engines, from the technical foundations to site structure and content.',
        capabilities: [
          'Technical SEO audits, indexing, loading speed and mobile usability.',
          'Keyword research, page titles, descriptions and page structure.',
          'Structured data, internal links and monitoring in Google Search Console.',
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
        {index === 3 && (
          <g transform="translate(140 60)">
            <g className={styles.backLayer}>
              <path className={styles.axis} d="M-111-31H104M-111 32H104M-73-46V46M69-46V46" />
              <path className={styles.fine} d="M-78-30v70h103" />
            </g>
            <g className={styles.objectLayer}>
              <rect className={styles.plate} x="-70" y="-37" width="106" height="71" rx="3" />
              <path className={styles.fine} d="M-70-23H36M-58-11h55m-55 7h43m-43 14h55m-55 7h35" />
              <path className={styles.browserDots} d="M-62-30h.1m4.8 0h.1m4.8 0h.1" />
              <Conductor path="M-110 17h17l14-17h9" />
            </g>
            <g className={styles.foreLayer}>
              <circle className={styles.plate} cx="46" cy="1" r="25" />
              <circle className={styles.fine} cx="46" cy="1" r="18" />
              <path className={styles.spark} d="m63 19 25 25m-46-43h8m-4-4v8" />
              <circle className={styles.light} cx="46" cy="1" r="2" />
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
            <article key={index} data-signal-ignore className={index === 3 ? `${styles.card} ${styles.seoCard}` : styles.card}>
              <ServiceDiagram index={index} />
              <div className={styles.body}>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <ul className={styles.capabilities}>
                  {service.capabilities.map(capability => <li key={capability}>{capability}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
