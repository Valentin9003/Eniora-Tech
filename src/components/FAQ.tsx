import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Reveal } from './Reveal'
import { IconArrowDown } from './icons'
import styles from './FAQ.module.css'

export function FAQ() {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(0)

  // FAQPage structured data — kept in sync with the visible Q&A (good for SEO
  // rich results). Built from the same translations the accordion renders.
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
    <section id="faq" className={`section ${styles.section}`}>
      <span className={styles.orbs} aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <Reveal className="section-head center">
          <span className="eyebrow">{t.faq.eyebrow}</span>
          <h2 className="section-title">
            {t.faq.titleStart} <span className="grad">{t.faq.titleHighlight}</span>
          </h2>
          <p className="section-subtitle">{t.faq.subtitle}</p>
        </Reveal>

        <div className={styles.list}>
          {t.faq.items.map((item, index) => {
            const isOpen = open === index
            return (
              <Reveal key={item.q} delay={index * 60}>
                <div className={[styles.item, isOpen ? styles.open : ''].filter(Boolean).join(' ')}>
                  <button
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : index)}
                  >
                    <span>{item.q}</span>
                    <span className={styles.icon} aria-hidden="true">
                      <IconArrowDown width={18} height={18} />
                    </span>
                  </button>
                  <div className={styles.panel}>
                    <div className={styles.panelInner}>
                      <p className={styles.answer}>{item.a}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  )
}
