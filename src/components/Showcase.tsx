import type { ComponentType, SVGProps } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import { SpotlightCard } from './SpotlightCard'
import {
  IconApi,
  IconBot,
  IconCrm,
  IconDashboard,
  IconLink,
  IconStore,
  IconSystem,
} from './icons'
import styles from './Showcase.module.css'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const icons: Record<string, IconComponent> = {
  store: IconStore,
  system: IconSystem,
  crm: IconCrm,
  link: IconLink,
  dashboard: IconDashboard,
  bot: IconBot,
  api: IconApi,
}

export function Showcase() {
  const { t } = useI18n()

  return (
    <section id="work" className="section">
      <div className="container">
        <Reveal className="section-head center">
          <span className="eyebrow">{t.showcase.eyebrow}</span>
          <h2 className="section-title">
            {t.showcase.titleStart} <span className="grad">{t.showcase.titleHighlight}</span>
          </h2>
          <p className="section-subtitle">{t.showcase.subtitle}</p>
        </Reveal>

        <div className={styles.grid}>
          {t.showcase.items.map((item, index) => {
            const Icon = icons[item.id] ?? IconStore
            return (
              <Reveal
                key={item.id}
                delay={index * 60}
                className={item.featured ? styles.featuredCell : undefined}
              >
                <SpotlightCard>
                  <span className={styles.icon}>
                    <Icon />
                  </span>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.text}>{item.description}</p>
                  {item.featured && <span className={styles.tag}>{t.showcase.tag}</span>}
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
