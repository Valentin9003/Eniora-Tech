import { useI18n } from '../i18n/I18nContext'
import { Logo } from './Logo'
import styles from './Footer.module.css'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.top}>
          <div>
            <a href="#top" className={styles.brand} aria-label="Eniora Tech">
              <Logo variant="mark" className={styles.brandMark} aria-hidden="true" />
              <span>ENIORA<sup className={styles.registered}>®</sup> <b>TECH</b></span>
            </a>
            <p className={styles.tagline}>{t.footer.tagline}</p>
          </div>
          <div className={styles.linkCols}>
            {t.footer.columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h3 className={styles.colTitle}>{column.title}</h3>
                <ul className={styles.colList}>
                  {column.links.map((link) => (
                    <li key={link.href}><a className={styles.link} href={link.href}>{link.label}</a></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className={styles.bottom}>
          <div className={styles.legal}>
            <p>© ENIORA®. {t.footer.rights}</p>
            <p className={styles.trademark}>{t.footer.trademark}</p>
          </div>
          <a className={styles.link} href="#top">{t.footer.backToTop}</a>
        </div>
      </div>
    </footer>
  )
}
