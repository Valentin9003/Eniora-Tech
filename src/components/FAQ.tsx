import shared from './StudioSections.module.css'
import { CelestialTargets } from './cinema/CelestialTargets'
import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import styles from './FAQ.module.css'

export function FAQ() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(0)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return (
    <section id="faq" className={shared.section} aria-labelledby="faq-heading">
      <div className={`container ${shared.spread}`}>
        <header className={shared.chapterHead}>
          <span className="eyebrow">{t.faq.eyebrow}</span>
          <h2 id="faq-heading" className={styles.title}>{t.faq.titleStart} <em>{t.faq.titleHighlight}</em></h2>
          <p className={styles.subtitle}>{t.faq.subtitle}</p>
        </header>
        <CelestialTargets className={shared.aperture} />
        <div className={`${shared.chapterBody} ${styles.list}`}>
          {t.faq.items.map((item, index) => {
            const isOpen = open === index
            const answerId = `faq-answer-${index}`
            return (
              <div key={answerId} className={styles.item}>
                <h3>
                  <button
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpen(isOpen ? null : index)}
                  >
                    {item.q}
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <div id={answerId} className={styles.panel} aria-hidden={!isOpen}>
                  <div className={styles.clip}><p className={styles.answer}>{item.a}</p></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  )
}
