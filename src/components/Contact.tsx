import type { ChangeEvent, ComponentType, FormEvent, SVGProps } from 'react'
import { useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { CodeBackdrop } from './CodeBackdrop'
import { Reveal } from './Reveal'
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconLocation,
  IconMail,
  IconPhone,
} from './icons'
import styles from './Contact.module.css'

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

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>
const detailIcons: Record<string, IconComponent> = {
  phone: IconPhone,
  clock: IconClock,
  location: IconLocation,
}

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
        return undefined // company is optional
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
    return Object.keys(next).length === 0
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
    <section id="contact" className={`section ${styles.section}`}>
      <CodeBackdrop />
      <div className={`container ${styles.inner}`}>
        <div className={styles.layout}>
          <Reveal className={styles.intro}>
            <span className="eyebrow">{t.contact.eyebrow}</span>
            <h2 className="section-title">
              {t.contact.titleStart} <span className="grad">{t.contact.titleHighlight}</span>
            </h2>
            <p className="section-subtitle">{t.contact.subtitle}</p>

            <ul className={styles.details}>
              {t.contact.details.map((detail) => {
                const Icon = detailIcons[detail.id] ?? IconMail
                return (
                  <li key={detail.id} className={styles.detail}>
                    <span className={styles.detailIcon}>
                      <Icon />
                    </span>
                    <span className={styles.detailText}>
                      <span className={styles.detailLabel}>{detail.label}</span>
                      {detail.href ? (
                        <a className={styles.detailValue} href={detail.href}>
                          {detail.value}
                        </a>
                      ) : (
                        <span className={styles.detailValue}>{detail.value}</span>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Reveal>

          <Reveal className={styles.formWrap} delay={80}>
            {status === 'sent' ? (
              <div className={styles.success} role="status">
                <span className={styles.successIcon}>
                  <IconCheck width={28} height={28} />
                </span>
                <h3 className={styles.successTitle}>{t.contact.successTitle}</h3>
                <p className={styles.successText}>{t.contact.successText}</p>
                <button type="button" className="btn btn-ghost" onClick={() => setStatus('idle')}>
                  {t.contact.successAgain}
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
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
                  <Field
                    id="name"
                    label={t.contact.nameLabel}
                    placeholder={t.contact.namePlaceholder}
                    value={form.name}
                    error={errors.name}
                    onChange={handleChange}                  />
                  <Field
                    id="email"
                    label={t.contact.emailLabel}
                    type="email"
                    placeholder={t.contact.emailPlaceholder}
                    value={form.email}
                    error={errors.email}
                    onChange={handleChange}                  />
                </div>

                <Field
                  id="phone"
                  label={t.contact.phoneLabel}
                  type="tel"
                  placeholder={t.contact.phonePlaceholder}
                  value={form.phone}
                  error={errors.phone}
                  onChange={handleChange}
                />

                <div className={styles.field}>
                  <label htmlFor="message" className={styles.label}>
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    className={[styles.input, styles.textarea, errors.message ? styles.invalid : '']
                      .filter(Boolean)
                      .join(' ')}
                    placeholder={t.contact.messagePlaceholder}
                    rows={5}
                    value={form.message}
                    onChange={handleChange}                  />
                  {errors.message && <span className={styles.errorMsg}>{errors.message}</span>}
                </div>

                {status === 'error' && <p className={styles.formError}>{t.contact.errSend}</p>}
                {status === 'limited' && <p className={styles.formError}>{t.contact.errLimit}</p>}

                <button
                  type="submit"
                  className={`btn btn-primary ${styles.submit}`}
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? (
                    t.contact.sending
                  ) : (
                    <>
                      {t.contact.submit} <IconArrowRight width={18} height={18} />
                    </>
                  )}
                </button>
                <p className={styles.note}>{t.contact.note}</p>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}

interface FieldProps {
  id: keyof FormState
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  type?: string
  placeholder?: string
  error?: string
}

function Field({ id, label, value, onChange, type = 'text', placeholder, error }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        className={[styles.input, error ? styles.invalid : ''].filter(Boolean).join(' ')}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  )
}
