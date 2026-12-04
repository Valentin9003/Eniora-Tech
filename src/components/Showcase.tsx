import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import { IconCart, IconIntegration, IconStore } from './icons'
import shared from './StudioSections.module.css'
import styles from './Showcase.module.css'

const experience = {
  bg: {
    kicker: 'Практически опит',
    title: 'Опит в сложни системи',
    intro: 'Основателят на ENIORA TECH има над 10 години професионален full-stack опит с корпоративни приложения, интеграции и системи с високо натоварване.',
    tabs: 'Области на опит',
    from: 'Източник',
    to: 'Получател',
    focus: 'Фокус',
    example: 'Примерна връзка',
    steps: [
      { label: 'ERP', badge: 'Планиране', title: 'ERP и вериги на доставки', text: 'Интеграции със SAP Business One, Plex и други ERP системи. Поръчки, наличности и планиране на веригата на доставки.', from: 'Онлайн магазин', to: 'ERP и склад' },
      { label: 'Индустрия', badge: 'Автоматизация', title: 'Производство и устройства', text: 'Опит с Rockwell Automation и OTTO. Интеграции с роботика, касови апарати и индустриални принтери с адаптивни етикети.', from: 'Бизнес система', to: 'Принтер / робот' },
      { label: 'Финанси', badge: 'Надеждност', title: 'Банкови и държавни системи', text: 'Интеграции с банков софтуер, НАП и НОИ. Критични приложения, при които коректните данни, проследимостта и устойчивостта при натоварване са ключови.', from: 'Приложение', to: 'Банкова система' },
    ],
  },
  en: {
    kicker: 'Practical experience',
    title: 'Experience with complex systems',
    intro: 'ENIORA TECH’s founder brings over 10 years of professional full-stack experience with enterprise applications, integrations and systems under heavy load.',
    tabs: 'Areas of experience',
    from: 'Source',
    to: 'Recipient',
    focus: 'Focus',
    example: 'Example connection',
    steps: [
      { label: 'ERP', badge: 'Planning', title: 'ERP and supply chains', text: 'Integrations with SAP Business One, Plex and other ERP systems. Orders, inventory and supply-chain planning.', from: 'Online store', to: 'ERP / warehouse' },
      { label: 'Industry', badge: 'Automation', title: 'Production and devices', text: 'Experience with Rockwell Automation and OTTO. Integrations with robotics, cash registers and industrial printers with adaptive labels.', from: 'Business system', to: 'Printer / robot' },
      { label: 'Finance', badge: 'Reliability', title: 'Banking and public systems', text: 'Integrations with banking software and Bulgaria’s revenue and social security authorities, NRA and NSSI. Critical applications where data accuracy, traceability and resilience under load matter.', from: 'Application', to: 'Banking system' },
    ],
  },
}

const areas = ['erp', 'industry', 'finance']
const icons = [IconCart, IconStore, IconIntegration]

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
