import { useEffect, useRef, useState } from 'react'
import { useActiveSection } from '../hooks/useActiveSection'
import { useI18n } from '../i18n/I18nContext'
import { IconClose, IconMenu } from './icons'
import { LanguageToggle } from './LanguageToggle'
import { NavBrand } from './NavBrand'
import { useCinema } from './cinema/CinemaContext'
import styles from './Navbar.module.css'

const sectionIds = ['top', 'services', 'work', 'technologies', 'process', 'contact']

export function Navbar() {
  const { lang } = useI18n()
  const { playing, togglePlaying, ready } = useCinema()
  const bg = lang === 'bg'
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const active = useActiveSection(sectionIds)
  const links = [
    { id: 'services', label: bg ? 'Експертиза' : 'Expertise' },
    { id: 'work', label: bg ? 'Опит' : 'Experience' },
    { id: 'technologies', label: bg ? 'Архитектура' : 'Architecture' },
    { id: 'process', label: bg ? 'Подход' : 'Delivery' },
  ]
  const motionLabel = playing
    ? (bg ? 'Спрете движението на фона' : 'Pause background motion')
    : (bg ? 'Пуснете движението на фона' : 'Play background motion')
  const showMotionControl = ready && active !== 'top' && scrolled
  const motionControl = (
    <button className={styles.motionButton} type="button" aria-label={motionLabel} title={motionLabel} onClick={togglePlaying} style={{ visibility: showMotionControl ? undefined : 'hidden' }} tabIndex={showMotionControl ? undefined : -1} aria-hidden={!showMotionControl}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        {playing ? <path d="M6 4v12m8-12v12" stroke="currentColor" strokeWidth="2.2" /> : <path d="m6 4 10 6-10 6z" fill="currentColor" />}
      </svg>
    </button>
  )
  const contact = bg ? 'Контакт' : 'Contact'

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
        <a href="#top" className={styles.brand} aria-label="ENIORA Technology" onClick={() => setOpen(false)}><NavBrand /></a>
        <ul className={styles.desktopLinks}>
          {links.map(({ id, label }) => <li key={id}><a href={`#${id}`} aria-current={active === id ? 'location' : undefined} className={`${styles.link} ${active === id ? styles.linkActive : ''}`}>{label}</a></li>)}
        </ul>
        <div className={styles.actions}>{motionControl}<LanguageToggle /><a href="#contact" className={styles.navCta}>{contact}</a></div>
        <div className={styles.mobileActions}>
          {motionControl}<LanguageToggle compact />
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
