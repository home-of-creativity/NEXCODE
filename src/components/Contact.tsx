import { FormEvent, ReactNode, useId, useState } from "react"
import { Magnetic } from "./Magnetic"
import { SocialLinks } from "./SocialLinks"
import { site } from "../config/site"
import { useLocale } from "../i18n/locale"

type Status = "idle" | "sending" | "success" | "error"
type Errors = Partial<Record<"name" | "company" | "email" | "phone" | "service" | "message", string>>

const empty = {
  name: "",
  company: "",
  email: "",
  phone: "",
  service: "",
  message: "",
  honey: "",
}

export function Contact({ variant = "flat" }: { variant?: "flat" | "bay" }) {
  const { dict, locale } = useLocale()
  const copy = dict.contact
  const panel = variant === "bay" ? "border border-paper/15 bg-surface" : "rounded-[1.6rem] bg-surface ring-1 ring-paper/10"
  const baseId = useId()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>("idle")
  const [detail, setDetail] = useState("")

  function update(field: keyof typeof empty, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    if (status !== "sending") setStatus("idle")
  }

  function validate() {
    const next: Errors = {}
    if (values.name.trim().length < 2) next.name = copy.errors.name
    if (values.company.trim().length < 2) next.company = copy.errors.company
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = copy.errors.email
    if (values.phone.replace(/\D/g, "").length < 8) next.phone = copy.errors.phone
    if (!values.service) next.service = copy.errors.service
    if (values.message.trim().length < 20) next.message = copy.errors.message
    return next
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    setDetail("")
    if (Object.keys(next).length > 0) {
      setStatus("idle")
      return
    }
    if (values.honey) {
      setStatus("error")
      return
    }
    setStatus("sending")
    try {
      const response = await fetch(site.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          company: values.company.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          service: values.service,
          message: values.message.trim(),
          _subject: "Premium X — project inquiry",
          _template: "table",
          _captcha: "false",
          _replyto: values.email.trim(),
        }),
      })
      const payload = await readPayload(response)
      if (!accepted(response, payload)) {
        setDetail(clean(payload.message))
        setStatus("error")
        return
      }
      setValues(empty)
      setStatus("success")
    } catch {
      setDetail("")
      setStatus("error")
    }
  }

  return (
    <section id="contact" className={variant === "bay" ? "scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8" : "scroll-mt-24 px-4 py-12 sm:px-6 md:py-16 lg:px-8"}>
      <div className="mx-auto max-w-[1180px]">
        {variant === "bay" && <p className="mb-3 font-mono text-xs text-amber" dir="ltr">contact.ts</p>}
        <h2 className="section-title max-w-2xl text-paper">{copy.title}</h2>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted">{copy.body}</p>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <div className="grid gap-4">
            <div className={`overflow-hidden ${panel}`}>
              <iframe
                title={copy.openMap}
                src={`https://maps.google.com/maps?q=${site.map.lat},${site.map.lng}&hl=${locale}&z=16&output=embed`}
                className="h-72 w-full border-0 sm:h-80"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="flex flex-col gap-3 border-t border-paper/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-muted">{copy.location}</p>
                  <a className="mt-1 inline-block text-paper hover:text-amber" href={site.map.url} target="_blank" rel="noreferrer">
                    {site.location[locale]}
                  </a>
                </div>
                <a className="text-sm font-medium text-amber hover:text-paper" href={site.map.url} target="_blank" rel="noreferrer">
                  {copy.openMap}
                </a>
              </div>
            </div>
            <div className={`${panel} p-5 sm:p-6`}>
              <h3 className="text-lg text-paper">{copy.direct}</h3>
              <div className="mt-4 grid gap-3">
                <a className="group flex items-center gap-3 rounded-xl" href={`mailto:${site.email}`}>
                  <ChannelMark>
                    <MailIcon />
                  </ChannelMark>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{copy.email}</span>
                    <span className="mt-0.5 block break-all text-paper group-hover:text-amber">{site.email}</span>
                  </span>
                </a>
                <div className="flex items-start gap-3">
                  <ChannelMark>
                    <PhoneIcon />
                  </ChannelMark>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{copy.phone}</span>
                    <span className="mt-0.5 grid gap-1">
                      {site.phones.map((item) => (
                        <a key={item.tel} className="block text-paper hover:text-amber" href={`tel:${item.tel}`}>
                          <span dir="ltr">{item.display}</span>
                        </a>
                      ))}
                    </span>
                  </span>
                </div>
              </div>
              <SocialLinks className="mt-5" />
            </div>
          </div>
        <form className={`${panel} p-5 sm:p-7`} onSubmit={onSubmit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`${baseId}-name`} label={copy.name} value={values.name} error={errors.name} autoComplete="name" onChange={(value) => update("name", value)} />
            <Field id={`${baseId}-company`} label={copy.company} value={values.company} error={errors.company} autoComplete="organization" onChange={(value) => update("company", value)} />
            <Field id={`${baseId}-email`} label={copy.emailField} type="email" value={values.email} error={errors.email} autoComplete="email" onChange={(value) => update("email", value)} />
            <Field id={`${baseId}-phone`} label={copy.phoneField} type="tel" value={values.phone} error={errors.phone} autoComplete="tel" onChange={(value) => update("phone", value)} />
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-sm text-paper" htmlFor={`${baseId}-service`}>
              {copy.service}
            </label>
            <div className="relative">
              <select
                id={`${baseId}-service`}
                className="field appearance-none pe-10"
                value={values.service}
                aria-invalid={errors.service ? true : undefined}
                aria-describedby={errors.service ? `${baseId}-service-error` : undefined}
                onChange={(event) => update("service", event.target.value)}
              >
                <option value="">{copy.servicePlaceholder}</option>
                {dict.services.items.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-amber" aria-hidden="true">
                ▾
              </span>
            </div>
            {errors.service && (
              <p id={`${baseId}-service-error`} className="mt-2 text-sm text-[#ffd0c6]">
                {errors.service}
              </p>
            )}
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-sm text-paper" htmlFor={`${baseId}-message`}>
              {copy.message}
            </label>
            <textarea
              id={`${baseId}-message`}
              className="field"
              value={values.message}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? `${baseId}-message-error` : undefined}
              onChange={(event) => update("message", event.target.value)}
            />
            {errors.message && (
              <p id={`${baseId}-message-error`} className="mt-2 text-sm text-[#ffd0c6]">
                {errors.message}
              </p>
            )}
          </div>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`${baseId}-honey`}>Leave empty</label>
            <input id={`${baseId}-honey`} tabIndex={-1} autoComplete="off" value={values.honey} onChange={(event) => update("honey", event.target.value)} />
          </div>
          <div className="mt-6">
            <Magnetic>
              <button className="btn btn-primary" type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
                {status === "sending" ? copy.sending : copy.submit}
              </button>
            </Magnetic>
          </div>
          {status === "success" && (
            <p className="mt-4 text-sm text-amber" role="status" tabIndex={-1}>
              {copy.success}
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 text-sm text-[#ffd0c6]" role="alert" tabIndex={-1}>
              {copy.failure}
              {detail ? ` ${detail}` : ""}
            </p>
          )}
        </form>
        </div>
      </div>
    </section>
  )
}

function ChannelMark({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-amber ring-1 ring-paper/20">
      {children}
    </span>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        d="M8.2 3.8h2.2l1.2 3-1.6 1.1a12 12 0 0 0 5.1 5.1l1.1-1.6 3 1.2v2.2c0 .8-.6 1.5-1.4 1.6A14.2 14.2 0 0 1 6.6 5.2c.1-.8.8-1.4 1.6-1.4z"
      />
    </svg>
  )
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  type = "text",
  autoComplete,
}: {
  id: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  type?: string
  autoComplete: string
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-paper" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="field"
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#ffd0c6]">
          {error}
        </p>
      )}
    </div>
  )
}

async function readPayload(response: Response) {
  try {
    return (await response.json()) as { success?: boolean | string; message?: string; error?: string }
  } catch {
    return {}
  }
}

function accepted(response: Response, payload: { success?: boolean | string; message?: string; error?: string }) {
  if (!response.ok) return false
  if (payload.success === true || payload.success === "true") return true
  if (payload.success === false || payload.success === "false") return false
  if (typeof payload.message === "string" && /confirm|activat/i.test(payload.message)) return false
  if (payload.error) return false
  if (response.status === 204) return true
  return payload.success == null && Object.keys(payload).length > 0
}

function clean(value: unknown) {
  if (typeof value !== "string") return ""
  return value.replace(/<[^>]*>/g, "").trim().slice(0, 180)
}
