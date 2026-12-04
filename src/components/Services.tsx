import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Services.module.css'

const services = {
  bg: {
    label: 'Услуги',
    title: 'Какво разработваме',
    intro: 'За самостоятелни специалисти, онлайн бизнеси и компании със сложни процеси.',
    more: 'Какво включва',
    items: [
      {
        name: 'Уебсайтове и магазини',
        summary: 'От една страница за вашата услуга до онлайн магазин с плащания и доставки.',
        detail: 'UI/UX, адаптивен дизайн и техническо SEO за сайтове и SPA приложения. Каталог с продукти, варианти, цени и наличности, свързан с плащания и доставки.',
      },
      {
        name: 'Бизнес софтуер',
        summary: 'Управление на процеси и данни, от вътрешен инструмент до корпоративна платформа.',
        detail: 'Приложения в реално време, API и фонови услуги. Архитектура с микросървиси и Domain-Driven Design според сложността и натоварването.',
      },
      {
        name: 'Интеграции и AI',
        summary: 'Свързваме съществуващия ви софтуер и устройства и автоматизираме задачи с AI.',
        detail: 'ERP интеграции и автоматизиран обмен на данни. Внедряване на големи езикови модели (LLM) и машинно обучение с Amazon Web Services (AWS).',
      },
    ],
  },
  en: {
    label: 'Services',
    title: 'What we build',
    intro: 'For independent professionals, online businesses and companies with complex operations.',
    more: 'What’s included',
    items: [
      {
        name: 'Websites and online stores',
        summary: 'From a single page for your service to an online store with payments and delivery.',
        detail: 'UI/UX, responsive design and technical SEO for websites and single-page applications (SPAs). Product catalogues with variants, prices and stock, connected to payments and shipping.',
      },
      {
        name: 'Business software',
        summary: 'Manage your processes and data, from an internal tool to an enterprise platform.',
        detail: 'Real-time applications, APIs and background workers. Microservices and Domain-Driven Design where the complexity and workload call for them.',
      },
      {
        name: 'Integrations and AI',
        summary: 'Connect your existing software and devices, and automate tasks with AI.',
        detail: 'ERP integrations and automated data exchange. Large language model (LLM) integrations and machine learning with Amazon Web Services (AWS).',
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
                  <p>{service.detail}</p>
                </details>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
