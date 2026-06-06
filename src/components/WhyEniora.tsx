import type { ComponentType, SVGProps } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'
import {
  IconMaintain,
  IconPerformance,
  IconQuality,
  IconScalable,
  IconSecurity,
  IconSpark,
} from './icons'
import styles from './WhyEniora.module.css'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const icons: Record<string, IconComponent> = {
  quality: IconQuality,
  scalable: IconScalable,
  value: IconSpark,
  performance: IconPerformance,
  security: IconSecurity,
  maintain: IconMaintain,
}

export function WhyEniora() {
  const { t } = useI18n()

  return (
    <section id="why" className={`section ${styles.section} theme-dark`}>
      <span className={styles.aura} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <div className={styles.layout}>
          <Reveal className={styles.intro}>
            <span className="eyebrow">{t.why.eyebrow}</span>
            <h2 className="section-title">
              {t.why.titleStart} <span className="grad">{t.why.titleHighlight}</span>
            </h2>
            <p className="section-subtitle">{t.why.subtitle}</p>
            <div className={styles.statRow}>
              <div className={styles.bigStat}>
                <CountUp end={100} suffix="%" className={styles.bigValue} />
                <span className={styles.bigLabel}>{t.why.statLabel1}</span>
              </div>
              <div className={styles.bigStat}>
                <span className={styles.bigValue}>{t.why.statValue2}</span>
                <span className={styles.bigLabel}>{t.why.statLabel2}</span>
              </div>
            </div>
          </Reveal>

          <div className={styles.grid}>
            {t.why.items.map((value, index) => {
              const Icon = icons[value.id] ?? IconQuality
              return (
                <Reveal key={value.id} delay={index * 60}>
                  <article className={styles.card}>
                    <span className={styles.icon}>
                      <Icon />
                    </span>
                    <div>
                      <h3 className={styles.cardTitle}>{value.title}</h3>
                      <p className={styles.cardText}>{value.description}</p>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
