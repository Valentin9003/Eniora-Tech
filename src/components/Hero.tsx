import { useI18n } from '../i18n/I18nContext'
import { CountUp } from './CountUp'
import { Magnetic } from './Magnetic'
import { ParticleField } from './ParticleField'
import { IconArrowDown, IconArrowRight } from './icons'
import styles from './Hero.module.css'

/** Renders an animated counter when the value is numeric (e.g. "99.9%"). */
function StatValue({ value }: { value: string }) {
  const match = value.match(/^([\d.]+)(.*)$/)
  if (!match) return <>{value}</>
  const decimals = match[1].includes('.') ? 1 : 0
  return <CountUp end={parseFloat(match[1])} decimals={decimals} suffix={match[2]} />
}

export function Hero() {
  const { t } = useI18n()

  return (
    <section id="top" className={styles.hero}>
      <div className={styles.bg} aria-hidden="true">
        <ParticleField />
        <div className={styles.glow} />
      </div>

      <div className={`container ${styles.inner}`}>
        <span className={`eyebrow ${styles.eyebrow}`}>{t.hero.eyebrow}</span>

        <h1 className={styles.title}>
          {t.hero.titleStart}
          <br />
          <span className="grad">{t.hero.titleHighlight}</span>.
        </h1>

        <p className={styles.lead}>{t.hero.lead}</p>
        <p className={styles.lead2}>{t.hero.lead2}</p>

        <div className={styles.ctas}>
          <Magnetic>
            <a href="#contact" id="start-project-cta" className="btn btn-primary">
              {t.hero.ctaStart} <IconArrowRight width={18} height={18} />
            </a>
          </Magnetic>
          <Magnetic>
            <a href="#services" className="btn btn-ghost">
              {t.hero.ctaServices}
            </a>
          </Magnetic>
        </div>

        <ul className={styles.stats}>
          {t.hero.stats.map((stat) => (
            <li key={stat.label} className={styles.stat}>
              <span className={styles.statValue}>
                <StatValue value={stat.value} />
              </span>
              <span className={styles.statLabel}>{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <a href="#services" className={styles.scroll} aria-label={t.hero.ctaServices}>
        <IconArrowDown width={18} height={18} />
      </a>
    </section>
  )
}
