import { useI18n } from '../i18n/I18nContext'
import { Logo } from './Logo'
import { ParticleField } from './ParticleField'
import { IconArrowDown, IconArrowRight } from './icons'
import styles from './Hero.module.css'

export function Hero() {
  const { t } = useI18n()

  return (
    <section id="top" className={styles.hero}>
      <div className={styles.bg} aria-hidden="true">
        <ParticleField />
        <div className={styles.glow} />
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <span className="eyebrow">{t.hero.eyebrow}</span>

          <h1 className={styles.title}>
            {t.hero.titleStart} <span className="grad">{t.hero.titleHighlight}</span>.
          </h1>

          <p className={styles.lead}>{t.hero.lead}</p>

          <div className={styles.ctas}>
            <a href="#contact" className="btn btn-primary">
              {t.hero.ctaStart} <IconArrowRight width={18} height={18} />
            </a>
            <a href="#services" className="btn btn-ghost">
              {t.hero.ctaServices}
            </a>
          </div>

          <ul className={styles.stats}>
            {t.hero.stats.map((stat) => (
              <li key={stat.label} className={styles.stat}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.brandArt} aria-hidden="true">
          <span className={styles.glowOrb} />
          <Logo variant="full" className={styles.logo} />
        </div>
      </div>

      <a href="#services" className={styles.scroll} aria-label={t.hero.ctaServices}>
        <IconArrowDown width={18} height={18} />
      </a>
    </section>
  )
}
