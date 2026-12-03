import { CelestialTargets } from './cinema/CelestialTargets'
import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Services.module.css'

const services = {
  bg: {
    label: 'Услуги',
    title: 'Какво разработваме',
    intro: 'От първия ви сайт до платформата, с която екипът ви работи всеки ден.',
    more: 'Какво включва',
    items: [
      {
        name: 'Уебсайтове и портали',
        summary: 'Фирмени сайтове, портфолиа и клиентски портали с интерфейс, създаден за телефон и компютър.',
        detail: 'Проектираме страниците и навигацията, разработваме интерфейса и свързваме формите и клиентските профили с нужните системи.',
      },
      {
        name: 'Онлайн магазини',
        summary: 'Каталог, поръчки и плащания в магазин, съобразен с начина, по който продавате.',
        detail: 'Моделираме продуктите и техните варианти. Свързваме наличности, плащания и куриери, за да управлявате пътя от кошницата до доставката.',
      },
      {
        name: 'Бизнес софтуер и API',
        summary: 'Вътрешни приложения и интеграции, които свързват данните, екипите и ежедневната работа.',
        detail: 'Проектираме архитектурата и разработваме CRM системи, табла и API. Автоматизираме прехвърлянето на данни между вашите инструменти.',
      },
    ],
  },
  en: {
    label: 'Services',
    title: 'What we build',
    intro: 'From your first website to the platform your team opens every morning.',
    more: 'What’s included',
    items: [
      {
        name: 'Websites and portals',
        summary: 'Company sites, portfolios and customer portals designed for the screen in your visitor’s hands.',
        detail: 'We map out pages and navigation, develop the interface and connect forms and customer accounts to the systems that need them.',
      },
      {
        name: 'Online stores',
        summary: 'Product catalogues, checkout and payments built around the way you sell.',
        detail: 'We model products and variants, then connect stock, payments and couriers so your team can follow each order from cart to delivery.',
      },
      {
        name: 'Business software and APIs',
        summary: 'Internal applications and integrations that connect your team, its data and its daily work.',
        detail: 'We design the architecture, develop CRM systems, dashboards and APIs, and automate the transfer of data between your tools.',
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
          <g transform="translate(140 61) rotate(-17)">
            <defs>
              <radialGradient id="service-globe" cx="34%" cy="27%" r="77%">
                <stop stopColor="#8a7858" stopOpacity=".67" />
                <stop offset=".58" stopColor="#332d24" />
                <stop offset="1" stopColor="#0e1117" />
              </radialGradient>
            </defs>
            <g className={styles.haloLayer}>
              <ellipse className={styles.fine} rx="87" ry="21" transform="rotate(10)" />
              <ellipse className={styles.hairline} rx="90" ry="23" transform="rotate(9)" />
              <ellipse className={styles.axis} rx="77" ry="31" transform="rotate(-22)" />
            </g>
            <g className={styles.objectLayer}>
              <circle r="38" fill="url(#service-globe)" />
              <ellipse className={styles.fine} rx="29" ry="38" />
              <ellipse rx="14" ry="38" />
              <ellipse className={styles.fine} rx="4" ry="38" />
              <ellipse rx="38" ry="10" />
              <path className={styles.fine} d="M-33-18 Q0-4 33-18 M-33 18 Q0 30 33 18 M-23-30 Q0-20 23-30" />
            </g>
            <g className={styles.foreLayer}>
              <Conductor path="M-81-13C-95 3-62 17-8 23C45 29 83 20 84 10C85 2 68-5 51-9" />
              <Conductor delayed path="M-42 30C-19 29 27 3 40-27" />
              <path className={styles.spark} d="M-83-13h8m-4-4v8" />
              <circle className={styles.light} cx="84" cy="10" r="1.9" />
            </g>
          </g>
        )}
        {index === 1 && (
          <g transform="translate(140 65)">
            <defs>
              <linearGradient id="service-plate" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
                <stop stopColor="#687b99" /><stop offset="1" stopColor="#161f2d" />
              </linearGradient>
            </defs>
            <g className={styles.haloLayer}>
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
            <g className={styles.haloLayer}>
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
        <header className={shared.chapterHead}>
          <div>
            <p className={shared.kicker}>{copy.label}</p>
            <h2 className={shared.title} id="services-heading">{copy.title}</h2>
          </div>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <CelestialTargets className={shared.aperture} />
        <div className={`${shared.chapterBody} ${styles.grid}`}>
          {copy.items.map((service, index) => (
            <article key={index} className={styles.card}>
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
