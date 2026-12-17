import { useMemo, useRef, useState } from 'react'
import { registrationForm as form } from '../config/registration.js'
import { site } from '../config/site.js'
import { compressImage, makeCode, regSoon, regStatus, submitRegistration } from '../lib/registration.js'
import { SplitWords, eventDateText } from '../components/ui.jsx'
import { TLink } from '../components/Transition.jsx'
import { AwardsLink } from '../components/Nav.jsx'
import { scrollToEl } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

const allFields = form.sections.flatMap((s) => s.fields)

/** A WhatsApp chat link for a Sri Lankan number, e.g. 0777383275 → https://wa.me/94777383275 */
const waLink = (phone) => {
  const d = String(phone).replace(/\D/g, '')
  return `https://wa.me/${d.startsWith('0') ? '94' + d.slice(1) : d}`
}
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
  </svg>
)
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Is a section / field shown? `showIf: { field: 'category', is: 'AIESECer' }` (or `is: ['A', 'B']`).
 * Hidden questions are neither required nor sent.
 */
export function shown(item, values) {
  const c = item && item.showIf
  if (!c) return true
  const v = values[c.field]
  const want = Array.isArray(c.is) ? c.is : [c.is]
  return Array.isArray(v) ? v.some((x) => want.includes(x)) : want.includes(v)
}
const visibleFields = (values) =>
  form.sections.filter((s) => shown(s, values)).flatMap((s) => s.fields.filter((f) => shown(f, values)))

function validate(field, value, photos) {
  const empty =
    field.type === 'photo'
      ? !(photos[field.name] && photos[field.name].length)
      : field.type === 'checkbox'
        ? !(value && value.length)
        : field.type === 'consent'
          ? !value
          : !String(value ?? '').trim()
  if (field.required && empty) {
    if (field.type === 'photo') return 'Please add a photo.'
    if (field.type === 'consent') return 'Please confirm to continue.'
    if (field.type === 'radio' || field.type === 'select') return 'Please choose an option.'
    return 'This field is required.'
  }
  if (empty) return ''
  if (field.type === 'email' && !EMAIL.test(String(value).trim())) return 'Enter a valid email address.'
  if (field.pattern && !new RegExp(field.pattern).test(String(value).trim())) return field.patternMessage || 'Please check this value.'
  return ''
}

function PhotoField({ field, files, onChange, error }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const [local, setLocal] = useState('')
  const max = field.maxFiles || 1
  const maxMB = field.maxSizeMB || 15

  async function add(list) {
    setLocal('')
    const picked = Array.from(list).slice(0, max - files.length)
    if (!picked.length) return
    setBusy(true)
    const out = []
    for (const f of picked) {
      if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) {
        setLocal(`“${f.name}” isn’t an image.`)
        continue
      }
      if (f.size > maxMB * 1024 * 1024) {
        setLocal(`“${f.name}” is larger than ${maxMB} MB.`)
        continue
      }
      try {
        const c = await compressImage(f)
        out.push({ ...c, name: f.name })
      } catch (e) {
        setLocal(e.message)
      }
    }
    setBusy(false)
    onChange([...files, ...out])
  }

  return (
    <div className={`ph-field ${error || local ? 'has-error' : ''}`} id={`f-${field.name}`}>
      {files.length > 0 && (
        <ul className="ph-field__list">
          {files.map((f, i) => (
            <li key={i} className="ph-field__item">
              <img src={f.dataUrl} alt={`Selected photo ${i + 1}`} />
              <span className="ph-field__meta">
                <b>{f.name}</b>
                <small>
                  {f.width}×{f.height} · {(f.bytes / 1024).toFixed(0)} KB
                </small>
              </span>
              <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length < max && (
        <button
          type="button"
          className={`ph-drop ${drag ? 'is-drag' : ''}`}
          onClick={() => input.current.click()}
          onDragOver={(e) => (e.preventDefault(), setDrag(true))}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            add(e.dataTransfer.files)
          }}
          aria-describedby={`${field.name}-help`}
        >
          <span className="ph-drop__icon" aria-hidden="true">
            {busy ? <i className="spin" /> : '✦'}
          </span>
          <span className="ph-drop__t">{busy ? 'Preparing your photo…' : field.dropLabel || 'Drop a photo here, or browse'}</span>
          <span className="ph-drop__s">
            {max > 1 ? `Up to ${max} photos` : 'One photo'} · we’ll resize it for you
          </span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*,.heic,.heif"
        multiple={max > 1}
        hidden
        onChange={(e) => {
          add(e.target.files)
          e.target.value = ''
        }}
      />
      {local && <p className="f-err">{local}</p>}
    </div>
  )
}

function Field({ field, value, setValue, photos, setPhotos, error, onBlur }) {
  const id = `f-${field.name}`
  const common = {
    id,
    name: field.name,
    onBlur,
    'aria-invalid': !!error,
    'aria-describedby': field.help ? `${field.name}-help` : undefined,
  }
  let control
  switch (field.type) {
    case 'textarea':
      control = <textarea {...common} rows={4} placeholder={field.placeholder} value={value || ''} onChange={(e) => setValue(e.target.value)} />
      break
    case 'select':
      control = (
        <div className="f-select">
          <select {...common} value={value || ''} onChange={(e) => setValue(e.target.value)}>
            <option value="" disabled>
              {field.placeholder || 'Choose one'}
            </option>
            {field.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      )
      break
    case 'radio':
    case 'checkbox':
      control = (
        <div className="f-choices" role={field.type === 'radio' ? 'radiogroup' : 'group'} aria-labelledby={`${id}-l`}>
          {field.options.map((o) => {
            const checked = field.type === 'radio' ? value === o : (value || []).includes(o)
            return (
              <label key={o} className={`f-choice ${checked ? 'is-on' : ''}`}>
                <input
                  type={field.type}
                  name={field.name}
                  value={o}
                  checked={checked}
                  onBlur={onBlur}
                  onChange={() =>
                    field.type === 'radio'
                      ? setValue(o)
                      : setValue(checked ? (value || []).filter((x) => x !== o) : [...(value || []), o])
                  }
                />
                <span>{o}</span>
              </label>
            )
          })}
        </div>
      )
      break
    case 'consent':
      return (
        <div className={`f f--full ${error ? 'has-error' : ''}`}>
          <label className="f-consent">
            <input type="checkbox" {...common} checked={!!value} onChange={(e) => setValue(e.target.checked)} />
            <span className="f-consent__box" aria-hidden="true" />
            <span>
              {field.label}
              {field.required && <i className="f-req"> *</i>}
            </span>
          </label>
          {error && <p className="f-err">{error}</p>}
        </div>
      )
    case 'photo':
      control = <PhotoField field={field} files={photos[field.name] || []} onChange={(list) => setPhotos(field.name, list)} error={error} />
      break
    default:
      control = (
        <input
          {...common}
          type={field.type === 'tel' ? 'tel' : field.type}
          inputMode={field.type === 'tel' ? 'tel' : undefined}
          autoComplete={{ full_name: 'name', email: 'email', phone: 'tel' }[field.name]}
          placeholder={field.placeholder}
          value={value || ''}
          onChange={(e) => setValue(e.target.value)}
        />
      )
  }
  return (
    <div className={`f ${field.width === 'half' ? 'f--half' : 'f--full'} ${error ? 'has-error' : ''}`}>
      <label className="f-label" htmlFor={['radio', 'checkbox', 'photo'].includes(field.type) ? undefined : id} id={`${id}-l`}>
        {field.label}
        {field.required && <i className="f-req"> *</i>}
      </label>
      {control}
      {field.help && (
        <p className="f-help" id={`${field.name}-help`}>
          {field.help}
        </p>
      )}
      {error && <p className="f-err">{error}</p>}
    </div>
  )
}

function Ticket({ result, values }) {
  return (
    <div className="ticket" role="status">
      <div className="ticket__main">
        <p className="kicker">Legacy ’26 · Confirmation</p>
        <h2>{form.successTitle}</h2>
        <p>{form.successMessage}</p>
        {result.preview && (
          <p className="ticket__preview">
            Preview mode: the registration endpoint isn’t connected yet, so this entry was only saved in this browser.
          </p>
        )}
        <div className="ticket__row">
          {site.registration.whatsappGroup && (
            <a className="btn btn--gold" href={site.registration.whatsappGroup} target="_blank" rel="noopener noreferrer">
              Join the delegates’ WhatsApp group <span aria-hidden="true">↗</span>
            </a>
          )}
          <TLink to="/" className="btn btn--navy">
            Back to Legacy <span aria-hidden="true">↗</span>
          </TLink>
          <AwardsLink className="btn btn--ghost-dark">Apply for an award ↗</AwardsLink>
        </div>
      </div>
      <div className="ticket__stub">
        <img src={asset('/brand/legacy-logo2.webp')} alt="" />
        <small>{values.category || 'Guest'}</small>
        <b>{values.full_name || 'You'}</b>
        <small>Confirmation code</small>
        <code>{result.code}</code>
        <small>{eventDateText()}</small>
      </div>
    </div>
  )
}

export default function Register() {
  const [values, setValues] = useState({})
  const [photos, setPhotosState] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverError, setServerError] = useState('')
  const [result, setResult] = useState(null)
  const honey = useRef(null)

  const visible = useMemo(() => visibleFields(values), [values])
  const errors = useMemo(() => {
    const e = {}
    visible.forEach((f) => {
      const msg = validate(f, values[f.name], photos)
      if (msg) e[f.name] = msg
    })
    return e
  }, [visible, values, photos])

  const required = visible.filter((f) => f.required)
  const done = required.filter((f) => !errors[f.name]).length
  const progress = required.length ? done / required.length : 1

  const setValue = (name) => (v) => setValues((s) => ({ ...s, [name]: v }))
  const setPhotos = (name, list) => setPhotosState((s) => ({ ...s, [name]: list }))
  const touch = (name) => () => setTouched((t) => ({ ...t, [name]: true }))

  async function onSubmit(e) {
    e.preventDefault()
    setServerError('')
    if (Object.keys(errors).length) {
      setTouched(Object.fromEntries(visible.map((f) => [f.name, true])))
      const first = visible.find((f) => errors[f.name])
      // choice and photo fields have no input with that id: fall back to their label, so the error is always shown
      scrollToEl(document.getElementById(`f-${first.name}`) || document.getElementById(`f-${first.name}-l`), -160)
      setTimeout(() => document.getElementById(`f-${first.name}`)?.focus?.({ preventScroll: true }), 600)
      return
    }
    const code = makeCode()
    if (honey.current && honey.current.value) {
      setResult({ ok: true, code })
      setStatus('done')
      return
    }
    setStatus('sending')
    try {
      // every question is sent (hidden ones empty), so the Google Sheet keeps one tidy column order
      const fields = {}
      const isShown = new Set(visible.map((f) => f.name))
      allFields.forEach((f) => {
        if (f.type === 'photo') return
        const v = isShown.has(f.name) ? values[f.name] : ''
        fields[f.name] = Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : (v ?? '')
      })
      const photoPayload = Object.fromEntries(
        Object.entries(photos)
          .filter(([k]) => isShown.has(k))
          .map(([k, list]) => [k, list.map((p) => ({ name: p.name, dataUrl: p.dataUrl }))]),
      )
      const res = await submitRegistration({ code, fields, photos: photoPayload })
      setResult({ ...res, code: res.code || code })
      setStatus('done')
      setTimeout(() => scrollToEl('#reg', -110), 120)
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
      setStatus('idle')
    }
  }

  return (
    <>
      <section className="page-hero page-hero--center reg-hero">
        <p className="page-hero__serif rv-load">
          Legacy ’26 · <b>Registration</b>
        </p>
        <h1 className="page-hero__t page-hero__t--huge">
          <SplitWords text="Reserve" />
          <br />
          <em>
            <SplitWords text="your place" />
          </em>
        </h1>
        <p className="page-hero__lead rv-load">{form.intro}</p>
        <p className="reg-hero__meta rv-load">
          <span>✦ {eventDateText()}</span>
          {site.event.venue && <span>✦ {site.event.venue}</span>}
          {site.event.dressCode && <span>✦ {site.event.dressCode}</span>}
        </p>
      </section>

      <section className="reg" id="reg">
        {regStatus() === 'closed' ? (
          <div className="reg__closed">
            <h2>Registrations are closed</h2>
            <p>{site.registration.closedMessage}</p>
          </div>
        ) : status === 'done' && result ? (
          <Ticket result={result} values={values} />
        ) : (
          <>
          {form.details && (
            <aside className="reg-info" aria-label="Event details">
              <dl>
                {form.details.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
              {form.contacts?.length > 0 && (
                <div className="reg-info__contacts">
                  <span className="reg-info__more">More info · chat on WhatsApp</span>
                  <ul>
                    {form.contacts.map((c) => (
                      <li key={c.phone}>
                        <a
                          className="reg-contact"
                          href={waLink(c.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Chat with ${c.name} on WhatsApp (${c.phone})`}
                        >
                          <span className="reg-contact__ph">
                            {c.photo ? <img src={asset(c.photo)} alt="" loading="lazy" /> : <i>{c.name[0]}</i>}
                          </span>
                          <span className="reg-contact__text">
                            <b>{c.name}</b>
                            <small>{c.phone}</small>
                          </span>
                          <span className="reg-contact__wa" aria-hidden="true">
                            <WhatsAppIcon />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          )}
          {regSoon() ? (
            <div className="reg__soon">
              <img src={asset('/brand/legacy-logo2.webp')} alt="" />
              <p className="kicker">Registration</p>
              <h2>
                Opening <em>soon</em>
              </h2>
              <p>{site.registration.soonMessage}</p>
              <a className="btn btn--gold" href={site.links.instagram} target="_blank" rel="noopener noreferrer">
                Follow @lc_sliit <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : (
          <form className="reg__card" onSubmit={onSubmit} noValidate>
            <div className="reg__progress" aria-hidden="true">
              <i style={{ transform: `scaleX(${progress})` }} />
            </div>
            <div className="reg__head">
              <img src={asset('/brand/legacy-logo2.webp')} alt="" />
              <div>
                <h2>{form.title}</h2>
                <p>
                  {done} of {required.length} required answers complete
                </p>
              </div>
            </div>

            {form.sections
              .filter((sec) => shown(sec, values))
              .map((sec, si) => (
              <fieldset className="reg__sec" key={sec.title}>
                <legend>
                  <span>{String(si + 1).padStart(2, '0')}</span>
                  {sec.title}
                </legend>
                {sec.intro && <p className="reg__sec-intro">{sec.intro}</p>}
                <div className="reg__fields">
                  {sec.fields.filter((f) => shown(f, values)).map((f) => (
                    <Field
                      key={f.name}
                      field={f}
                      value={values[f.name]}
                      setValue={setValue(f.name)}
                      photos={photos}
                      setPhotos={(n, l) => {
                        setPhotos(n, l)
                        setTouched((t) => ({ ...t, [n]: true }))
                      }}
                      error={touched[f.name] ? errors[f.name] : ''}
                      onBlur={touch(f.name)}
                    />
                  ))}
                </div>
              </fieldset>
            ))}

            <div className="hp" aria-hidden="true">
              <label>
                Website
                <input ref={honey} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {serverError && (
              <p className="reg__error" role="alert">
                {serverError}
              </p>
            )}

            <div className="reg__submit">
              <button type="submit" className="btn btn--gold btn--lg" disabled={status === 'sending'}>
                {status === 'sending' ? (
                  <>
                    <i className="spin" /> Sealing your place…
                  </>
                ) : (
                  <>
                    Complete registration <span aria-hidden="true">↗</span>
                  </>
                )}
              </button>
              <p>Your details and photos are stored privately by the Legacy ’26 organizing committee.</p>
            </div>
          </form>
          )}
          </>
        )}
      </section>
    </>
  )
}
