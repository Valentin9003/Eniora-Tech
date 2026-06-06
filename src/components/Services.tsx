import type { ComponentType, SVGProps } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import {
  IconAutomation,
  IconCart,
  IconCode,
  IconIntegration,
  IconMicroservices,
  IconPayment,
} from './icons'
import styles from './Services.module.css'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const icons: Record<string, IconComponent> = {
  custom: IconCode,
  ecommerce: IconCart,
  integrations: IconIntegration,
  payments: IconPayment,
  microservices: IconMicroservices,
  automation: IconAutomation,
}

export function Services() {
  const { t } = useI18n()

  return (
    <section id="services" className={`section ${styles.section}`}>
      <span className={styles.blobs} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <Reveal className="section-head">
          <span className="eyebrow">{t.services.eyebrow}</span>
          <h2 className="section-title">
            {t.services.titleStart} <span className="grad">{t.services.titleHighlight}</span>
          </h2>
          <p className="section-subtitle">{t.services.subtitle}</p>
        </Reveal>

        <div className={styles.grid}>
          {t.services.items.map((service, index) => {
            const Icon = icons[service.id] ?? IconCode
            return (
              <Reveal key={service.id} delay={index * 70}>
                <SpotlightCard>
                  <span className={styles.icon}>
                    <Icon />
                  </span>
                  <h3 className={styles.title}>{service.title}</h3>
                  <p className={styles.text}>{service.description}</p>
                  <ul className={styles.points}>
                    {service.points.map((point) => (
                      <li key={point} className={styles.point}>
                        {point}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
