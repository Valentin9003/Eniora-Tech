import { useI18n } from '../i18n/I18nContext'
import { CodeBackdrop } from './CodeBackdrop'
import { Reveal } from './Reveal'
import styles from './Process.module.css'

export function Process() {
  const { t } = useI18n()

  return (
    <section id="process" className={`section ${styles.section} theme-dark`}>
      <span className={styles.glow} aria-hidden="true" />
      <CodeBackdrop />
      <div className={`container ${styles.inner}`}>
        <Reveal className="section-head center">
          <span className="eyebrow">{t.process.eyebrow}</span>
          <h2 className="section-title">
            {t.process.titleStart} <span className="grad">{t.process.titleHighlight}</span>
          </h2>
          <p className="section-subtitle">{t.process.subtitle}</p>
        </Reveal>

        <ol className={styles.timeline}>
          {t.process.items.map((step, index) => (
            <li key={step.title} className={styles.item}>
              <Reveal delay={index * 50} className={styles.itemInner}>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <div className={styles.card}>
                  <h3 className={styles.title}>{step.title}</h3>
                  <p className={styles.text}>{step.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
