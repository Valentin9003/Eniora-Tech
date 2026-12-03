import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n/I18nContext'
import { IconCart, IconIntegration, IconStore } from './icons'
import shared from './StudioSections.module.css'
import styles from './Showcase.module.css'

const journey = {
  bg: {
    kicker: 'Интерактивен пример',
    title: 'Какво се случва след „Поръчай“?',
    intro: 'Разгледайте как магазинът, складът и куриерът обменят информация в една примерна интеграция.',
    tabs: 'Етапи на поръчката',
    from: 'Източник',
    to: 'Получател',
    event: 'Събитие',
    steps: [
      { label: 'Поръчка', title: 'Магазинът приема поръчката', text: 'При завършване на покупката магазинът записва избраните продукти, количествата и адреса. След това изпраща заявка към склада.', from: 'Магазин', to: 'Склад' },
      { label: 'Наличност', title: 'Складът заделя стоката', text: 'Складовата система проверява наличностите и запазва заявените количества. Магазинът получава потвърждение, че поръчката може да се подготви.', from: 'Склад', to: 'Магазин' },
      { label: 'Доставка', title: 'Клиентът получава номер за проследяване', text: 'При готова пратка системата заявява товарителница. Куриерът връща номер за проследяване, който се записва към поръчката.', from: 'Куриер', to: 'Магазин' },
    ],
  },
  en: {
    kicker: 'Interactive example',
    title: 'What happens after checkout?',
    intro: 'Explore how a store, a warehouse and a courier exchange information in a sample integration.',
    tabs: 'Order stages',
    from: 'Source',
    to: 'Recipient',
    event: 'Event',
    steps: [
      { label: 'Order', title: 'The store accepts the order', text: 'At checkout, the store records the items, quantities and delivery address. It then sends a stock request to the warehouse.', from: 'Store', to: 'Warehouse' },
      { label: 'Stock', title: 'The warehouse reserves the items', text: 'The inventory system checks stock and sets aside the requested quantities. The store receives confirmation that the order can be prepared.', from: 'Warehouse', to: 'Store' },
      { label: 'Delivery', title: 'The customer gets a tracking number', text: 'Once the parcel is ready, the system requests a shipping label. The courier returns a tracking number and the store attaches it to the order.', from: 'Courier', to: 'Store' },
    ],
  },
}

const events = ['OrderPlaced', 'StockReserved', 'ShipmentCreated']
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
  const copy = journey[lang]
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
                  id={`order-tab-${index}`}
                  key={events[index]}
                  aria-selected={selected === index}
                  aria-controls={`order-panel-${index}`}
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
              key={events[index]}
              id={`order-panel-${index}`}
              role="tabpanel"
              aria-labelledby={`order-tab-${index}`}
              hidden={selected !== index}
              tabIndex={0}
              className={styles.panel}
            >
              <div className={styles.signal}>
                <span>{copy.event}</span>
                <code>{events[index]}</code>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <div className={styles.route}>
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
