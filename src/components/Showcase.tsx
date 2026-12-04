import { useI18n } from '../i18n/I18nContext'
import shared from './StudioSections.module.css'
import styles from './Showcase.module.css'

const experience = {
  bg: {
    kicker: 'Нашият опит',
    title: 'Опит в сложни бизнес системи',
    intro: 'Производство, финанси, управление на бизнеса и жизнен цикъл на продуктите. Нашият опит е в архитектурата, кода и свързването на тези системи.',
    systemsTitle: 'Системи и интеграции',
    systems: 'Опитът ни включва разработка и развитие на решението на Plex за планиране на веригата за доставки. Продуктът на Rockwell Automation обединява прогнозиране на търсенето, оптимизиране на запасите и планиране на производството. Работили сме и със SAP Business One и други бизнес системи, роботизирана логистика OTTO, банков софтуер и интеграции с държавни институции.',
    productTitle: 'Собствена платформа за електронна търговия',
    productStatus: 'В разработка',
    product: 'Модулна платформа с отделни приложения за магазина, администрацията и съдържанието. Разработваме и онлайн магазини, включително собствен сайт за свещи и подаръци.',
  },
  en: {
    kicker: 'Our experience',
    title: 'Experience with complex business systems',
    intro: 'Manufacturing, finance, business operations and product lifecycle management. Our experience covers the architecture, code and connections behind these systems.',
    systemsTitle: 'Systems and integrations',
    systems: 'Our experience includes developing and improving Plex Supply Chain Planning. Rockwell Automation’s solution brings together demand forecasting, inventory optimisation and production planning. We have also worked with SAP Business One and other business systems, OTTO robotic logistics, banking software and integrations with government institutions.',
    productTitle: 'Our own ecommerce platform',
    productStatus: 'In development',
    product: 'A modular platform with separate storefront, administration and content applications. We also develop online stores, including our own candle and gift website.',
  },
}

export function Showcase() {
  const { lang } = useI18n()
  const copy = experience[lang]

  return (
    <section id="work" className={shared.section} aria-labelledby="work-heading">
      <div className={`container ${shared.spread}`}>
        <header className={shared.chapterHead} data-signal-ignore>
          <p className={shared.kicker}>{copy.kicker}</p>
          <h2 className={shared.title} id="work-heading">{copy.title}</h2>
          <p className={shared.intro}>{copy.intro}</p>
        </header>
        <div className={`${shared.chapterBody} ${styles.overview}`} data-signal-ignore>
          <div className={styles.context}>
            <h3>{copy.systemsTitle}</h3>
            <p>{copy.systems}</p>
          </div>
          <div className={styles.product}>
            <h3>{copy.productTitle}</h3>
            <span className={styles.status}>{copy.productStatus}</span>
            <p>{copy.product}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
