import shared from './StudioSections.module.css'
import type { ChangeEvent, FormEvent } from 'react'
import { useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { IconCheck, IconPhone } from './icons'
import styles from './Contact.module.css'
import { trackSuccessfulInquiry } from '../lib/analytics'

interface FormState {
  name: string
  email: string
  phone: string
  message: string
}

const empty: FormState = { name: '', email: '', phone: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Lenient phone check — accepts mobile & landline, BG or international, so it
// never blocks a real visitor. Allows digits, spaces, +, -, () and 6–15 digits.
const PHONE_RE = /^[+()\d\s-]{6,}$/
function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return PHONE_RE.test(value.trim()) && digits.length >= 6 && digits.length <= 15
}

// Free, serverless email delivery via Web3Forms. The access key is public by
// design — it only allows sending to the email registered with Web3Forms.
const WEB3FORMS_KEY = '35a7b3fc-4111-4736-934a-b7bb4918c94c'
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'

// Lightweight client-side rate limit: max 2 sends per 24h per browser.
// Deters casual abuse so a bot can't burn the free email quota. (Not real
// security — for that, enable a captcha in the Web3Forms dashboard.)
const RATE_KEY = 'eniora_contact_submits'
const RATE_LIMIT = 2
const RATE_WINDOW = 24 * 60 * 60 * 1000

function getRecentSubmits(): number[] {
  try {
    const raw = localStorage.getItem(RATE_KEY)
    const arr = raw ? (JSON.parse(raw) as number[]) : []
    const cutoff = Date.now() - RATE_WINDOW
    return arr.filter((time) => time > cutoff)
  } catch {
    return []
  }
}

function recordSubmit() {
  try {
    const recent = getRecentSubmits()
    recent.push(Date.now())
    localStorage.setItem(RATE_KEY, JSON.stringify(recent))
  } catch {
    /* ignore storage errors */
  }
}

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'limited'

export function Contact() {
  const { t } = useI18n()
  const [form, setForm] = useState<FormState>(empty)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [status, setStatus] = useState<Status>('idle')
  const botRef = useRef<HTMLInputElement>(null)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    if (status === 'error') setStatus('idle')
  }

  function fieldError(field: keyof FormState, value: string): string | undefined {
    const v = value.trim()
    switch (field) {
      case 'name':
        return v ? undefined : t.contact.errName
      case 'email':
        return !v
          ? t.contact.errEmailRequired
          : EMAIL_RE.test(v)
            ? undefined
            : t.contact.errEmailInvalid
      case 'phone':
        return !v ? t.contact.errPhone : isValidPhone(v) ? undefined : t.contact.errPhoneInvalid
      case 'message':
        return v.length < 10 ? t.contact.errMessage : undefined
      default:
        return undefined
    }
  }

  function validate(): boolean {
    const required: (keyof FormState)[] = ['name', 'email', 'phone', 'message']
    const next: Partial<FormState> = {}
    for (const field of required) {
      const err = fieldError(field, form[field])
      if (err) next[field] = err
    }
    setErrors(next)
    const firstInvalid = required.find((field) => next[field])
    if (firstInvalid) document.getElementById(firstInvalid)?.focus()
    return !firstInvalid
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return
    // Honeypot: if a bot filled the hidden field, silently drop it.
    if (botRef.current?.value) {
      setStatus('sent')
      setForm(empty)
      return
    }

    // Rate limit: max RATE_LIMIT submissions per 24h from this browser.
    if (getRecentSubmits().length >= RATE_LIMIT) {
      setStatus('limited')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `[ENIORA TECH] Ново клиентско запитване - ${form.name.trim().replace(/[\r\n]+/g, ' ')}`,
          from_name: 'ENIORA TECH',
          source: 'https://eniora.tech',
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: form.message,
        }),
      })
      const data = (await res.json()) as { success?: boolean }
      if (res.ok && data.success) {
        trackSuccessfulInquiry()
        recordSubmit()
        setStatus('sent')
        setForm(empty)
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-heading" className={shared.section}>
      <div className={`container ${shared.spread} ${shared.reverse}`}>
        <div className={shared.chapterHead} data-signal-ignore>
          <span className="eyebrow">{t.contact.eyebrow}</span>
          <h2 id="contact-heading" className={styles.title}>
            {t.contact.titleStart} <em>{t.contact.titleHighlight}</em>
          </h2>
          <p className={styles.subtitle}>{t.contact.subtitle}</p>

          {t.contact.details.map((detail) => (
            <div key={detail.id} className={styles.detail}>
              <span className={styles.detailIcon} aria-hidden="true"><IconPhone width={19} height={19} /></span>
              <div>
                <span className={styles.detailLabel}>{detail.label}</span>
                <a className={styles.detailValue} href={detail.href}>{detail.value}</a>
              </div>
            </div>
          ))}
        </div>

        <div data-signal-ignore className={`${shared.chapterBody} ${styles.formWrap}`}>
          {status === 'sent' ? (
            <div className={styles.success} role="status">
              <span className={styles.successIcon} aria-hidden="true"><IconCheck width={26} height={26} /></span>
              <h3>{t.contact.successTitle}</h3>
              <p>{t.contact.successText}</p>
              <button type="button" className={styles.again} onClick={() => setStatus('idle')}>
                {t.contact.successAgain}
              </button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate aria-labelledby="contact-heading">
              <input
                ref={botRef}
                type="text"
                name="botcheck"
                className={styles.hp}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className={styles.row}>
                <Field id="name" label={t.contact.nameLabel} value={form.name} error={errors.name} onChange={handleChange} />
                <Field id="email" type="email" label={t.contact.emailLabel} value={form.email} error={errors.email} onChange={handleChange} />
              </div>
              <Field id="phone" type="tel" label={t.contact.phoneLabel} value={form.phone} error={errors.phone} onChange={handleChange} />
              <div className={styles.field}>
                <label htmlFor="message">{t.contact.messageLabel}</label>
                <textarea
                  id="message"
                  name="message"
                  className={styles.input}
                  placeholder={t.contact.messagePlaceholder}
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                />
                {errors.message && <span id="message-error" className={styles.errorMsg}>{errors.message}</span>}
              </div>
              {status === 'error' && <p role="alert" className={styles.formError}>{t.contact.errSend}</p>}
              {status === 'limited' && <p role="alert" className={styles.formError}>{t.contact.errLimit}</p>}
              <div className={styles.sendRow}>
                <button type="submit" className={styles.submit} disabled={status === 'sending'}>
                  {status === 'sending' ? t.contact.sending : t.contact.submit}
                </button>
                <p className={styles.note}>{t.contact.note}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

interface FieldProps {
  id: 'name' | 'email' | 'phone'
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  type?: 'text' | 'email' | 'tel'
  error?: string
}

function Field({ id, label, value, onChange, type = 'text', error }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        className={styles.input}
        autoComplete={id === 'phone' ? 'tel' : id}
        value={value}
        onChange={onChange}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <span id={`${id}-error`} className={styles.errorMsg}>{error}</span>}
    </div>
  )
}
