import { useCallback, useEffect, useMemo, useState } from 'react'
import { asset } from '../lib/asset.js'
import { lockScroll } from '../lib/scroll.js'
import {
  downloadCsv,
  driveId,
  facultyOf,
  fetchPhoto,
  fetchRegistrations,
  fieldLabel,
  forgetKey,
  formFields,
  guestsOf,
  orderHeaders,
  isPreview,
  photoFields,
  saveKey,
  savedKey,
} from '../lib/admin.js'

/* The private delegates dashboard at /admin — not linked anywhere on the site.
   Reads live from the Google Sheet through the Apps Script, after the admin password. */

const CATEGORIES = ['AIESECer', 'Non-AIESECer', 'Alumni']
const fmtDate = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(+d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
const dayKey = (iso) => {
  const d = new Date(iso)
  return Number.isNaN(+d) ? '' : d.toISOString().slice(0, 10)
}
/** Answers that can hold several choices (e.g. back office "TM, MKT") as a list. */
const listOf = (v) =>
  String(v || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
const countBy = (rows, get) => {
  const m = new Map()
  rows.forEach((r) => {
    const k = get(r)
    ;(Array.isArray(k) ? k : [k]).forEach((x) => x && m.set(x, (m.get(x) || 0) + 1))
  })
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}

function Login({ onIn, error, busy }) {
  const [key, setKey] = useState('')
  return (
    <div className="adm-login">
      <form
        className="adm-login__card"
        onSubmit={(e) => {
          e.preventDefault()
          onIn(key)
        }}
      >
        <img src={asset('/brand/legacy-logo2.webp')} alt="" />
        <p className="adm-kicker">Legacy ’26 · Organizing committee</p>
        <h1>Delegates dashboard</h1>
        {isPreview() && (
          <p className="adm-note">
            Preview mode: the registration endpoint isn’t connected yet, so any password opens registrations made in this browser.
          </p>
        )}
        <label htmlFor="adm-key">Admin password</label>
        <input id="adm-key" type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} autoFocus />
        {error && <p className="adm-err" role="alert">{error}</p>}
        <button className="btn btn--gold" type="submit" disabled={busy || (!key && !isPreview())}>
          {busy ? 'Opening…' : 'Open dashboard'}
        </button>
      </form>
    </div>
  )
}

function Stat({ label, value, note }) {
  return (
    <div className="adm-stat">
      <span className="adm-stat__l">{label}</span>
      <b className="adm-stat__v">{value}</b>
      {note && <span className="adm-stat__n">{note}</span>}
    </div>
  )
}

/** A ranked list of horizontal bars — one series, labelled directly. */
function Bars({ title, data, total }) {
  const max = Math.max(1, ...data.map((d) => d[1]))
  return (
    <section className="adm-card">
      <h2 className="adm-card__t">{title}</h2>
      {data.length === 0 ? (
        <p className="adm-empty">No answers yet</p>
      ) : (
        <ul className="adm-bars">
          {data.map(([k, v]) => (
            <li key={k} title={`${k}: ${v}${total ? ` (${Math.round((v / total) * 100)}%)` : ''}`}>
              <span className="adm-bars__k">{k}</span>
              <span className="adm-bars__track">
                <i style={{ width: `${(v / max) * 100}%` }} />
              </span>
              <span className="adm-bars__v">{v}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Registrations per day for the last 21 days. */
function Daily({ rows }) {
  const days = useMemo(() => {
    const counts = new Map(countBy(rows, (r) => dayKey(r['Submitted at'])))
    const out = []
    const today = new Date()
    for (let i = 20; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const k = d.toISOString().slice(0, 10)
      out.push([k, counts.get(k) || 0])
    }
    return out
  }, [rows])
  const max = Math.max(1, ...days.map((d) => d[1]))
  return (
    <section className="adm-card adm-card--wide">
      <h2 className="adm-card__t">Registrations per day · last 3 weeks</h2>
      <div className="adm-daily" role="img" aria-label="Registrations per day for the last three weeks">
        {days.map(([k, v]) => {
          const label = new Date(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
          return (
            <div className="adm-daily__col" key={k} title={`${label}: ${v} registration${v === 1 ? '' : 's'}`}>
              <span className="adm-daily__v">{v || ''}</span>
              <i style={{ height: `${(v / max) * 100}%` }} />
              <span className="adm-daily__d">{label.split(' ')[0]}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Photo({ k, url }) {
  const id = driveId(url)
  const [src, setSrc] = useState('')
  const [full, setFull] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    setSrc('')
    setErr('')
    if (!id) return
    fetchPhoto(k, id, full)
      .then((d) => live && setSrc(d || ''))
      .catch((e) => live && setErr(e.message))
    return () => {
      live = false
    }
  }, [k, id, full])
  if (url === 'preview') return <p className="adm-empty">Photo added (preview mode, not stored)</p>
  if (!id) return null
  return (
    <figure className="adm-photo">
      {src ? <img src={src} alt="Memory photo" /> : <span className="adm-photo__ph">{err || 'Loading photo…'}</span>}
      <figcaption>
        {!full && (
          <button type="button" onClick={() => setFull(true)}>
            Load full size
          </button>
        )}
        <a href={url} target="_blank" rel="noopener noreferrer">
          Open in Drive ↗
        </a>
      </figcaption>
    </figure>
  )
}

function Drawer({ row, k, headers, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    lockScroll(true) // the page behind stays still while the drawer is open (also on phones)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
    }
  }, [onClose])
  const known = formFields.map((f) => f.name)
  const extra = headers.filter((h) => !known.includes(h) && !['Submitted at', 'Confirmation code', 'userAgent'].includes(h))
  const list = [...known, ...extra].filter((h) => !photoFields.includes(h) && h !== 'consent' && String(row[h] ?? '').trim() !== '')
  return (
    <div className="adm-drawer" role="dialog" aria-modal="true" aria-label={row.full_name || 'Delegate'} onClick={onClose}>
      <aside className="adm-drawer__panel" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <button type="button" className="adm-drawer__x" onClick={onClose} aria-label="Close">
          ×
        </button>
        <p className="adm-kicker">{row.category || 'Delegate'}</p>
        <h2>{row.full_name || 'Unnamed'}</h2>
        <p className="adm-drawer__meta">
          <code>{row['Confirmation code']}</code> · registered {fmtDate(row['Submitted at'])}
        </p>
        {photoFields.map((p) => row[p] && <Photo key={p} k={k} url={row[p]} />)}
        <dl className="adm-dl">
          {list.map((h) => (
            <div key={h}>
              <dt>{fieldLabel(h)}</dt>
              <dd>{h === 'email' ? <a href={`mailto:${row[h]}`}>{row[h]}</a> : h === 'phone' ? <a href={`tel:${row[h]}`}>{row[h]}</a> : String(row[h])}</dd>
            </div>
          ))}
          <div>
            <dt>Consent</dt>
            <dd>{row.consent || 'Not given'}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="adm-filter">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function Dashboard({ data, k, onRefresh, onLogout, busy }) {
  const { rows, headers } = data
  const [q, setQ] = useState('')
  const [f, setF] = useState({ category: '', faculty: '', food: '', front_office: '', back_office: '' })
  const [open, setOpen] = useState(null)
  const set = (name) => (v) => setF((s) => ({ ...s, [name]: v }))

  const options = useMemo(
    () => ({
      faculty: [...new Set(rows.map(facultyOf).filter(Boolean))].sort(),
      food: ['Vegetarian', 'Non-Vegetarian'],
      front_office: formFields.find((x) => x.name === 'front_office')?.options || [],
      back_office: formFields.find((x) => x.name === 'back_office')?.options || [],
    }),
    [rows],
  )

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return rows.filter(
      (r) =>
        (!f.category || r.category === f.category) &&
        (!f.faculty || facultyOf(r) === f.faculty) &&
        (!f.food || r.food === f.food) &&
        (!f.front_office || r.front_office === f.front_office) &&
        (!f.back_office || listOf(r.back_office).includes(f.back_office)) &&
        (!s || [r.full_name, r.email, r.phone, r['Confirmation code']].some((v) => String(v || '').toLowerCase().includes(s))),
    )
  }, [rows, q, f])

  // stats follow the filters, so e.g. “Vegetarian + Alumni” shows that group's numbers
  const stats = useMemo(() => {
    const cat = Object.fromEntries(CATEGORIES.map((c) => [c, filtered.filter((r) => r.category === c).length]))
    const veg = filtered.filter((r) => r.food === 'Vegetarian').length
    const nonVeg = filtered.filter((r) => r.food === 'Non-Vegetarian').length
    const friends = filtered.reduce((n, r) => n + guestsOf(r).friends, 0)
    const family = filtered.reduce((n, r) => n + guestsOf(r).family, 0)
    const cannot = filtered.filter((r) => r.can_attend === 'No').length
    const photos = filtered.filter((r) => photoFields.some((p) => r[p])).length
    return { cat, veg, nonVeg, friends, family, cannot, photos, expected: filtered.length - cannot + friends + family }
  }, [filtered])

  const filtering = q || Object.values(f).some(Boolean)
  const exportHeaders = useMemo(() => orderHeaders(headers), [headers])

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-top__brand">
          <img src={asset('/brand/legacy-logo2.webp')} alt="" />
          <div>
            <p className="adm-kicker">Legacy ’26</p>
            <h1>Delegates dashboard</h1>
          </div>
        </div>
        <div className="adm-top__actions">
          <span className="adm-top__time">Updated {fmtDate(data.time)}</span>
          <button type="button" className="adm-btn" onClick={onRefresh} disabled={busy}>
            {busy ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--gold"
            onClick={() => downloadCsv(filtered, exportHeaders, `legacy26-delegates${filtering ? '-filtered' : ''}-${new Date().toISOString().slice(0, 10)}.csv`)}
            disabled={!filtered.length}
          >
            Export {filtering ? 'filtered ' : ''}to Excel (CSV)
          </button>
          <button type="button" className="adm-btn adm-btn--quiet" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      {data.preview && <p className="adm-note adm-note--bar">Preview mode: showing registrations made in this browser only. Connect the registration endpoint to see the real list.</p>}

      <div className="adm-stats">
        <Stat label={filtering ? 'Delegates (filtered)' : 'Delegates'} value={filtered.length} note={filtering ? `of ${rows.length} registered` : 'registered'} />
        {CATEGORIES.map((c) => (
          <Stat key={c} label={c} value={stats.cat[c]} />
        ))}
        <Stat label="Meals" value={`${stats.veg} · ${stats.nonVeg}`} note="vegetarian · non-veg" />
        <Stat label="Guests coming" value={stats.friends + stats.family} note={`${stats.friends} friends · ${stats.family} family`} />
        <Stat label="Expected attendance" value={stats.expected} note={stats.cannot ? `${stats.cannot} can’t attend` : 'delegates + guests'} />
        <Stat label="Memories shared" value={stats.photos} note="with a photo" />
      </div>

      <div className="adm-grid">
        <Daily rows={filtered} />
        <Bars title="By faculty" data={countBy(filtered, facultyOf)} total={filtered.length} />
        <Bars title="By year" data={countBy(filtered, (r) => r.year_semester).sort((a, b) => a[0].localeCompare(b[0]))} total={filtered.length} />
        <Bars title="Front office (AIESECers)" data={countBy(filtered, (r) => r.front_office)} total={filtered.length} />
        <Bars title="Back office (AIESECers)" data={countBy(filtered, (r) => listOf(r.back_office))} total={filtered.length} />
      </div>

      <section className="adm-card adm-list">
        <div className="adm-filters">
          <label className="adm-filter adm-filter--search">
            <span>Search</span>
            <input type="search" placeholder="Name, email, phone or code" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <Select label="Category" value={f.category} onChange={set('category')} options={CATEGORIES} />
          <Select label="Faculty" value={f.faculty} onChange={set('faculty')} options={options.faculty} />
          <Select label="Food" value={f.food} onChange={set('food')} options={options.food} />
          <Select label="Front office" value={f.front_office} onChange={set('front_office')} options={options.front_office} />
          <Select label="Back office" value={f.back_office} onChange={set('back_office')} options={options.back_office} />
          {filtering && (
            <button type="button" className="adm-btn adm-btn--quiet" onClick={() => (setQ(''), setF({ category: '', faculty: '', food: '', front_office: '', back_office: '' }))}>
              Clear
            </button>
          )}
        </div>

        <div className="adm-table" data-lenis-prevent>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Faculty / year</th>
                <th>Food</th>
                <th>Contact</th>
                <th>Code</th>
                <th>Registered</th>
                <th aria-label="Memory photo" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r['Confirmation code'] || i} onClick={() => setOpen(r)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpen(r)}>
                  <td className="adm-td-name">{r.full_name}</td>
                  <td>
                    <span className={`adm-tag adm-tag--${(r.category || '').toLowerCase().replace(/[^a-z]/g, '')}`}>{r.category}</span>
                  </td>
                  <td>
                    {facultyOf(r).replace('Faculty of ', '') || (r.category === 'Alumni' ? r.last_term && `Last term ${r.last_term}` : '')}
                    {r.year_semester && <small className="adm-inl"> · {r.year_semester}</small>}
                  </td>
                  <td>{r.food}</td>
                  <td>
                    {r.phone}
                    <small>{r.email}</small>
                  </td>
                  <td>
                    <code>{r['Confirmation code']}</code>
                  </td>
                  <td>{fmtDate(r['Submitted at'])}</td>
                  <td>{photoFields.some((p) => r[p]) ? <span className="adm-dot" title="Memory photo shared" /> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <p className="adm-empty adm-empty--pad">{rows.length ? 'No delegates match these filters.' : 'No registrations yet.'}</p>}
        </div>
      </section>

      {open && <Drawer row={open} k={k} headers={headers} onClose={() => setOpen(null)} />}
    </div>
  )
}

export default function Admin() {
  const [key, setKey] = useState(savedKey)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // keep the dashboard out of search engines
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex, nofollow'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])

  const load = useCallback(async (k) => {
    setBusy(true)
    setError('')
    try {
      const d = await fetchRegistrations(k)
      saveKey(k)
      setKey(k)
      // newest first, whatever order the sheet is in
      const t = (r) => +new Date(r['Submitted at']) || 0
      setData({ ...d, rows: [...d.rows].sort((x, y) => t(y) - t(x)) })
    } catch (e) {
      if (e.auth) {
        forgetKey()
        setKey('')
        setData(null)
      }
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    if (key) load(key)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <Login onIn={load} error={error} busy={busy} />
  return (
    <>
      {error && <p className="adm-note adm-note--bar adm-note--err">{error}</p>}
      <Dashboard
        data={data}
        k={key}
        busy={busy}
        onRefresh={() => load(key)}
        onLogout={() => {
          forgetKey()
          setKey('')
          setData(null)
        }}
      />
    </>
  )
}
