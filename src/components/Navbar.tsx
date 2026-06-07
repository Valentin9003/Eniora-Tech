import { useEffect, useState } from 'react'
import { useActiveSection } from '../hooks/useActiveSection'
import { useI18n } from '../i18n/I18nContext'
import { IconClose, IconMenu } from './icons'
import { LanguageToggle } from './LanguageToggle'
import { Logo } from './Logo'
import styles from './Navbar.module.css'

const sectionIds = ['services', 'why', 'technologies', 'process', 'work']

export function Navbar() {
  const { t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(sectionIds)

  const links = [
    { href: '#services', id: 'services', label: t.nav.services },
    { href: '#why', id: 'why', label: t.nav.why },
    { href: '#technologies', id: 'technologies', label: t.nav.technologies },
    { href: '#process', id: 'process', label: t.nav.process },
    { href: '#work', id: 'work', label: t.nav.work },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const headerClasses = [styles.header, scrolled ? styles.scrolled : '']
    .filter(Boolean)
    .join(' ')

  return (
    <header className={headerClasses}>
      <nav className={`${styles.nav} container`} aria-label="Primary">
        <a
          href="#top"
          className={styles.brand}
          aria-label="ENIORA Technology"
          onClick={() => setOpen(false)}
        >
          <Logo variant="lockup" className={styles.brandLogo} />
          <span className={styles.brandTech}>
            <span>Technology</span>
          </span>
        </a>

        <ul className={styles.desktopLinks}>
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={[styles.link, active === link.id ? styles.linkActive : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <LanguageToggle />
          <a href="#contact" className="btn btn-primary">
            {t.nav.startProject}
          </a>
        </div>

        <div className={styles.mobileActions}>
          <LanguageToggle />
          <button
            type="button"
            className={styles.menuBtn}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </nav>

      <div className={[styles.mobilePanel, open ? styles.mobileOpen : ''].filter(Boolean).join(' ')}>
        <ul className={styles.mobileLinks}>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={styles.mobileLink} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className={styles.mobileFooter}>
          <a href="#contact" className="btn btn-primary" onClick={() => setOpen(false)}>
            {t.nav.startProject}
          </a>
        </div>
      </div>
    </header>
  )
}
