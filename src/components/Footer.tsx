import { useI18n } from '../i18n/I18nContext'
import { IconLinkedin, IconMail, IconPhone, IconViber } from './icons'
import { Logo } from './Logo'
import styles from './Footer.module.css'

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className={`${styles.footer} theme-dark`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brandCol}>
            <a href="#top" className={styles.brand} aria-label="ENIORA Technology">
              <Logo variant="lockup" className={styles.brandLogo} />
              <span className={styles.brandTech}>
                <span>Technology</span>
              </span>
            </a>
            <p className={styles.tagline}>{t.footer.tagline}</p>
            <a className={styles.phone} href="tel:+359894434762">
              <IconPhone width={18} height={18} />
              0894 434 762
            </a>
            <div className={styles.socials}>
              <a className={styles.social} href="tel:+359894434762" aria-label="Call ENIORA">
                <IconPhone width={20} height={20} />
              </a>
              <a
                className={styles.social}
                href="viber://chat?number=%2B359894434762"
                aria-label="ENIORA on Viber"
              >
                <IconViber width={20} height={20} />
              </a>
              <a
                className={styles.social}
                href="mailto:office.eniora@gmail.com"
                aria-label="Email ENIORA"
              >
                <IconMail width={20} height={20} />
              </a>
              {/* LinkedIn — скрит за момента; махни style-а, за да го покажеш */}
              <a
                className={styles.social}
                href="#top"
                aria-label="ENIORA on LinkedIn"
                style={{ display: 'none' }}
              >
                <IconLinkedin width={20} height={20} />
              </a>
            </div>
          </div>

          <div className={styles.linkCols}>
            {t.footer.columns.map((column) => (
              <nav key={column.title} className={styles.linkCol} aria-label={column.title}>
                <h3 className={styles.colTitle}>{column.title}</h3>
                <ul className={styles.colList}>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className={styles.colLink}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className={styles.linkCol}>
              <h3 className={styles.colTitle}>{t.footer.contactTitle}</h3>
              <p className={styles.contactText}>{t.footer.contactText}</p>
              <a href="#contact" className="btn btn-primary">
                {t.footer.startProject}
              </a>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            © {year} ENIORA. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  )
}
