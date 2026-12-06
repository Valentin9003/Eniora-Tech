import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import {
  applyAnalyticsConsent, CONSENT_STORAGE_KEY, readAnalyticsConsent,
  saveAnalyticsConsent, trackLinkClick,
} from '../lib/analytics'
import type { AnalyticsConsent } from '../lib/analytics'
import styles from './AnalyticsConsent.module.css'

const AnalyticsPreferencesContext = createContext<(() => void) | null>(null)

export function AnalyticsConsentProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [choice, setChoice] = useState<AnalyticsConsent | null>(null)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    function syncConsent() {
      const saved = readAnalyticsConsent()
      setChoice(saved)
      setOpen(saved === null)
      applyAnalyticsConsent(saved)
    }
    function onStorage(event: StorageEvent) {
      if (event.key === CONSENT_STORAGE_KEY || event.key === null) syncConsent()
    }
    syncConsent()
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (choice !== 'granted') return
    document.addEventListener('click', trackLinkClick)
    return () => document.removeEventListener('click', trackLinkClick)
  }, [choice])

  useEffect(() => {
    if (open && editing) panel.current?.focus()
  }, [open, editing])

  const openPreferences = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setEditing(true)
    setOpen(true)
  }, [])

  function close() {
    setOpen(false)
    if (editing) returnFocus.current?.focus()
    setEditing(false)
  }

  function choose(next: AnalyticsConsent) {
    saveAnalyticsConsent(next)
    setChoice(next)
    close()
  }

  return (
    <AnalyticsPreferencesContext.Provider value={openPreferences}>
      {children}
      {open && (
        <section
          className={styles.banner}
          ref={panel}
          tabIndex={-1}
          aria-labelledby="analytics-consent-title"
          aria-describedby="analytics-consent-description"
          data-signal-ignore
        >
          <div className={styles.heading}>
            <h2 id="analytics-consent-title">{t.analytics.title}</h2>
            {editing && choice !== null && (
              <button type="button" className={styles.close} onClick={close} aria-label={t.analytics.close}>×</button>
            )}
          </div>
          <p id="analytics-consent-description">{t.analytics.description}</p>
          <a className={styles.details} href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            {t.analytics.details}
          </a>
          {editing && choice !== null && (
            <p className={styles.status}>{choice === 'granted' ? t.analytics.enabled : t.analytics.disabled}</p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.choice} onClick={() => choose('denied')}>{t.analytics.decline}</button>
            <button type="button" className={styles.choice} onClick={() => choose('granted')}>{t.analytics.accept}</button>
          </div>
        </section>
      )}
    </AnalyticsPreferencesContext.Provider>
  )
}

export function useAnalyticsPreferences() {
  const open = useContext(AnalyticsPreferencesContext)
  if (!open) throw new Error('Analytics preferences require AnalyticsConsentProvider.')
  return open
}
