import type { ChangeEvent, ComponentType, FormEvent, SVGProps } from 'react'
import { useState } from 'react'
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
  IconViber,
} from './icons'
import styles from './Contact.module.css'

interface FormState {
  name: string
  email: string
  company: string
  message: string
}

const empty: FormState = { name: '', email: '', company: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>
const detailIcons: Record<string, IconComponent> = {
  phone: IconPhone,
  viber: IconViber,
  mail: IconMail,
  clock: IconClock,
  location: IconLocation,
}

export function Contact() {
  const { t } = useI18n()
  const [form, setForm] = useState<FormState>(empty)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [sent, setSent] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validate(): boolean {
    const next: Partial<FormState> = {}
    if (!form.name.trim()) next.name = t.contact.errName
    if (!form.email.trim()) next.email = t.contact.errEmailRequired
    else if (!EMAIL_RE.test(form.email)) next.email = t.contact.errEmailInvalid
    if (form.message.trim().length < 10) next.message = t.contact.errMessage
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validate()) return
    // No backend wired in this template — surface a success state locally.
    // Replace with a POST to your API / email service when integrating.
    setSent(true)
    setForm(empty)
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
            {sent ? (
              <div className={styles.success} role="status">
                <span className={styles.successIcon}>
                  <IconCheck width={28} height={28} />
                </span>
                <h3 className={styles.successTitle}>{t.contact.successTitle}</h3>
                <p className={styles.successText}>{t.contact.successText}</p>
                <button type="button" className="btn btn-ghost" onClick={() => setSent(false)}>
                  {t.contact.successAgain}
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.row}>
                  <Field
                    id="name"
                    label={t.contact.nameLabel}
                    placeholder={t.contact.namePlaceholder}
                    value={form.name}
                    error={errors.name}
                    onChange={handleChange}
                  />
                  <Field
                    id="email"
                    label={t.contact.emailLabel}
                    type="email"
                    placeholder={t.contact.emailPlaceholder}
                    value={form.email}
                    error={errors.email}
                    onChange={handleChange}
                  />
                </div>

                <Field
                  id="company"
                  label={t.contact.companyLabel}
                  placeholder={t.contact.companyPlaceholder}
                  value={form.company}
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
                    onChange={handleChange}
                  />
                  {errors.message && <span className={styles.errorMsg}>{errors.message}</span>}
                </div>

                <button type="submit" className={`btn btn-primary ${styles.submit}`}>
                  {t.contact.submit} <IconArrowRight width={18} height={18} />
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
