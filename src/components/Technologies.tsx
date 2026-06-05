import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import styles from './Technologies.module.css'

export function Technologies() {
  const { t } = useI18n()
  const marquee = [...t.tech.marquee, ...t.tech.marquee]

  return (
    <section id="technologies" className="section">
      <div className="container">
        <Reveal className="section-head center">
          <span className="eyebrow">{t.tech.eyebrow}</span>
          <h2 className="section-title">
            {t.tech.titleStart} <span className="grad">{t.tech.titleHighlight}</span>
          </h2>
          <p className="section-subtitle">{t.tech.subtitle}</p>
        </Reveal>

        <Reveal className={styles.marquee}>
          <div className={styles.track}>
            {marquee.map((item, index) => (
              <span key={`${item}-${index}`} className={styles.chip}>
                {item}
              </span>
            ))}
          </div>
        </Reveal>

        <div className={styles.grid}>
          {t.tech.items.map((tech, index) => (
            <Reveal key={tech.name} delay={index * 50}>
              <article className={styles.card}>
                <span className={styles.badge} aria-hidden="true">
                  {tech.short}
                </span>
                <h3 className={styles.name}>{tech.name}</h3>
                <p className={styles.desc}>{tech.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
