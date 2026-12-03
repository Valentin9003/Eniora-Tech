import { useEffect, useRef, useState } from 'react'
import { useActiveSection } from '../hooks/useActiveSection'
import { useI18n } from '../i18n/I18nContext'
import { IconClose, IconMenu } from './icons'
import { LanguageToggle } from './LanguageToggle'
import { NavBrand } from './NavBrand'
import styles from './Navbar.module.css'

const sectionIds = ['top', 'services', 'work', 'process', 'technologies', 'contact']

export function Navbar() {
  const { lang } = useI18n()
  const bg = lang === 'bg'
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const active = useActiveSection(sectionIds)
  const links = [
    { id: 'services', label: bg ? 'Услуги' : 'Services' },
    { id: 'work', label: bg ? 'Демонстрация' : 'Demo' },
    { id: 'process', label: bg ? 'Процес' : 'Process' },
    { id: 'technologies', label: bg ? 'Технологии' : 'Technologies' },
  ]
  const contact = bg ? 'Обсъдете проект' : 'Discuss a project'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 921px)')
    const closeOnResize = () => { if (desktop.matches) setOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    desktop.addEventListener('change', closeOnResize)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnResize)
    }
  }, [open])

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <a className="skip" href="#main">{bg ? 'Към съдържанието' : 'Skip to content'}</a>
      <nav className={`container ${styles.nav}`} aria-label={bg ? 'Основно меню' : 'Main navigation'}>
        <a href="#top" className={styles.brand} aria-label="Eniora Tech" onClick={() => setOpen(false)}><NavBrand /></a>
        <ul className={styles.desktopLinks}>
          {links.map(({ id, label }) => <li key={id}><a href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={`${styles.link} ${active === id ? styles.linkActive : ''}`}>{label}</a></li>)}
        </ul>
        <div className={styles.actions}><LanguageToggle /><a href="#contact" className={styles.navCta}>{contact}</a></div>
        <div className={styles.mobileActions}>
          <LanguageToggle />
          <button ref={menuButton} type="button" className={styles.menuBtn} aria-label={open ? (bg ? 'Затвори менюто' : 'Close menu') : (bg ? 'Отвори менюто' : 'Open menu')} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </nav>
      <nav id="mobile-navigation" aria-label={bg ? 'Мобилна навигация' : 'Mobile navigation'} className={`${styles.mobilePanel} ${open ? styles.mobileOpen : ''}`}>
        <ul className={styles.mobileLinks}>{links.map(({ id, label }) => <li key={id}><a href={`#${id}`} className={styles.mobileLink} onClick={() => setOpen(false)}>{label}</a></li>)}</ul>
        <a href="#contact" className={styles.navCta} onClick={() => setOpen(false)}>{contact}</a>
      </nav>
    </header>
  )
}
