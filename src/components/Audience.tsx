import type { ComponentType, SVGProps } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import { IconBot, IconGlobe, IconIntegration, IconScalable, IconSpark, IconStore } from './icons'
import styles from './Audience.module.css'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const icons: Record<string, IconComponent> = {
  startups: IconSpark,
  smb: IconScalable,
  ecommerce: IconStore,
  professionals: IconGlobe,
  multisystem: IconIntegration,
  manual: IconBot,
}

export function Audience() {
  const { t } = useI18n()

  return (
    <section id="audience" className={`section ${styles.section}`}>
      <div className="container">
        <Reveal className="section-head center">
          <span className="eyebrow">{t.audience.eyebrow}</span>
          <h2 className="section-title">
            {t.audience.titleStart} <span className="grad">{t.audience.titleHighlight}</span>
          </h2>
        </Reveal>

        <div className={styles.grid}>
          {t.audience.items.map((item, index) => {
            const Icon = icons[item.id] ?? IconSpark
            return (
              <Reveal key={item.id} delay={index * 60}>
                <article className={styles.card}>
                  <span className={styles.icon}>
                    <Icon />
                  </span>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.desc}>{item.desc}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
