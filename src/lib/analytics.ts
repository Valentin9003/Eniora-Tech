// This public ID belongs to the eniora.tech GA4 property, not the candle shop.
const MEASUREMENT_ID = 'G-7HFJRJE0F8'
const SCRIPT_ID = 'eniora-google-analytics'
export const CONSENT_STORAGE_KEY = 'eniora-analytics-consent-v1'

export type AnalyticsConsent = 'granted' | 'denied'

type Gtag = (...args: unknown[]) => void
type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: Gtag
} & Partial<Record<`ga-disable-${typeof MEASUREMENT_ID}`, boolean>>

const deniedConsent = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const

let consent: AnalyticsConsent | null = null
let configured = false
let pageViewSent = false

function productionWindow(): AnalyticsWindow | null {
  if (typeof window === 'undefined' || !import.meta.env.PROD) return null
  if (window.location.protocol !== 'https:') return null
  if (!['eniora.tech', 'www.eniora.tech'].includes(window.location.hostname)) return null
  return window as AnalyticsWindow
}

export function readAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') return null
  try {
    const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    return saved === 'granted' || saved === 'denied' ? saved : null
  } catch {
    return null
  }
}

function pageContext() {
  let referrer = ''
  try {
    const url = new URL(document.referrer)
    if (url.protocol === 'https:' || url.protocol === 'http:') referrer = `${url.origin}/`
  } catch { /* An empty or invalid referrer is omitted. */ }

  return {
    // This is a single-page site. Never forward query strings or hash values.
    page_location: 'https://eniora.tech/',
    page_referrer: referrer,
    page_title: document.title,
  }
}

function clearAnalyticsCookies() {
  try {
    const names = document.cookie.split(';').map((cookie) => cookie.trim().split('=')[0])
      .filter((name) => name === '_ga' || name.startsWith('_ga_'))
    for (const name of names) {
      const expired = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`
      document.cookie = expired
      document.cookie = `${expired}; Domain=${window.location.hostname}`
      document.cookie = `${expired}; Domain=eniora.tech`
    }
  } catch { /* Opt-out still disables tracking when cookie access is blocked. */ }
}

export function applyAnalyticsConsent(next: AnalyticsConsent | null) {
  const win = productionWindow()
  consent = next
  if (!win) return

  // This flag also stops an already loaded Google tag when consent is revoked.
  win[`ga-disable-${MEASUREMENT_ID}`] = next !== 'granted'
  if (next !== 'granted') {
    if (configured) win.gtag?.('consent', 'update', deniedConsent)
    clearAnalyticsCookies()
    return
  }

  if (configured) {
    win.gtag?.('consent', 'update', { ...deniedConsent, analytics_storage: 'granted' })
    return
  }

  win.dataLayer = win.dataLayer || []
  win.gtag = function () { win.dataLayer!.push(arguments) }
  const gtag = win.gtag
  // Basic consent mode: even Google's script is absent until explicit consent.
  gtag('consent', 'default', deniedConsent)
  gtag('consent', 'update', { ...deniedConsent, analytics_storage: 'granted' })
  gtag('js', new Date())
  gtag('set', pageContext())
  gtag('config', MEASUREMENT_ID, {
    ...pageContext(),
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  configured = true

  const script = document.createElement('script')
  script.id = SCRIPT_ID
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  script.referrerPolicy = 'no-referrer'
  document.head.appendChild(script)

  // Module state survives StrictMode effect replays and preference reopening.
  if (!pageViewSent) {
    pageViewSent = true
    sendEvent('page_view')
  }
}

export function saveAnalyticsConsent(next: AnalyticsConsent) {
  try { window.localStorage.setItem(CONSENT_STORAGE_KEY, next) } catch {
    // The choice still applies to this page when browser storage is unavailable.
  }
  applyAnalyticsConsent(next)
}

function sendEvent(name: string, parameters: Record<string, string | boolean> = {}) {
  const win = productionWindow()
  if (consent !== 'granted' || !configured || !win?.gtag) return
  try {
    win.gtag('event', name, { ...parameters, ...pageContext(), send_to: MEASUREMENT_ID })
  } catch { /* Analytics must never interrupt a successfully delivered inquiry. */ }
}

export function trackSuccessfulInquiry() {
  sendEvent('generate_lead', { method: 'contact_form' })
}

export function trackLinkClick(event: MouseEvent) {
  if (consent !== 'granted' || !(event.target instanceof Element)) return
  const anchor = event.target.closest<HTMLAnchorElement>('a[href]')
  if (!anchor) return

  let url: URL
  try { url = new URL(anchor.href, window.location.href) } catch { return }
  if (url.protocol === 'tel:' || url.protocol === 'mailto:') {
    sendEvent('contact_click', { method: url.protocol === 'tel:' ? 'phone' : 'email' })
    return
  }
  if (!['https:', 'http:'].includes(url.protocol)) return
  if (['eniora.tech', 'www.eniora.tech', window.location.hostname].includes(url.hostname)) return

  // Enhanced outbound/form/search tracking is disabled in this GA4 stream.
  // Only public destination origin/path is sent, never link text or query data.
  sendEvent('click', { outbound: true, link_domain: url.hostname, link_url: `${url.origin}${url.pathname}` })
}
