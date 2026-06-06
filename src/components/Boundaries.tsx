import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import { IconClose } from './icons'
import styles from './Boundaries.module.css'

export function Boundaries() {
  const { t } = useI18n()

  return (
    <section id="boundaries" className={`section ${styles.section} theme-dark`}>
      <span className={styles.glow} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <Reveal className="section-head center">
          <span className="eyebrow">{t.boundaries.eyebrow}</span>
          <h2 className="section-title">
            {t.boundaries.titleStart} <span className="grad">{t.boundaries.titleHighlight}</span>
          </h2>
        </Reveal>

        <div className={styles.grid}>
          {t.boundaries.items.map((item, index) => (
            <Reveal key={item} delay={index * 70}>
              <article className={styles.card}>
                <span className={styles.x}>
                  <IconClose width={18} height={18} />
                </span>
                <p className={styles.text}>{item}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
