import shared from './StudioSections.module.css'
import { useI18n } from '../i18n/I18nContext'
import styles from './FAQ.module.css'

export function FAQ() {
  const { t } = useI18n()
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
        <header className={shared.chapterHead} data-signal-ignore>
          <span className="eyebrow">{t.faq.eyebrow}</span>
          <h2 id="faq-heading" className={styles.title}>{t.faq.titleStart} <em>{t.faq.titleHighlight}</em></h2>
          <p className={styles.subtitle}>{t.faq.subtitle}</p>
        </header>
        <div data-signal-ignore className={`${shared.chapterBody} ${shared.reading} ${styles.list}`}>
          {t.faq.items.map((item, index) => (
            <article key={item.q} className={styles.item} aria-labelledby={`faq-question-${index}`}>
              <h3 id={`faq-question-${index}`} className={styles.question}>{item.q}</h3>
              <p id={`faq-answer-${index}`} className={styles.answer}>{item.a}</p>
            </article>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  )
}
