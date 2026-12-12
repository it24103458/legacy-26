import { site } from '../config/site.js'
import { registrationForm } from '../config/registration.js'

/* Talks to the same Google Apps Script that stores registrations. The admin password is checked there
   (Script Property ADMIN_PASSWORD), so it never appears in the website code. */

const KEY = 'legacy-admin-key'
export const isPreview = () => !site.registration.endpoint

export const savedKey = () => sessionStorage.getItem(KEY) || ''
export const saveKey = (k) => sessionStorage.setItem(KEY, k)
export const forgetKey = () => sessionStorage.removeItem(KEY)

async function call(body) {
  const res = await fetch(site.registration.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // a "simple" request: no CORS preflight
    body: JSON.stringify({ action: 'admin', ...body }),
  })
  let data
  try {
    data = await res.json()
  } catch {
    throw new Error('The Google script sent an unexpected reply. Is it deployed with access “Anyone”?')
  }
  if (!data.ok) {
    const err = new Error(data.error || 'Request failed.')
    err.auth = data.auth === false
    throw err
  }
  return data
}

/** Every registration, newest first: { headers, rows, time } */
export async function fetchRegistrations(key) {
  if (isPreview()) {
    // preview mode: registrations made in this browser while the endpoint isn't connected
    await new Promise((r) => setTimeout(r, 400))
    const list = JSON.parse(localStorage.getItem('legacy-preview-registrations') || '[]')
    const rows = list
      .map((p) => ({
        'Submitted at': p.savedAt,
        'Confirmation code': p.code,
        ...p.fields,
        ...Object.fromEntries((p.photos || []).map((k) => [k, 'preview'])),
      }))
      .reverse()
    return { headers: [...new Set(rows.flatMap((r) => Object.keys(r)))], rows, time: new Date().toISOString(), preview: true }
  }
  return call({ op: 'list', key })
}

/** A registration photo as a data URL (thumbnail by default). */
export async function fetchPhoto(key, id, full = false) {
  if (isPreview()) return null
  const data = await call({ op: 'photo', key, id, size: full ? 'full' : 'thumb' })
  return data.dataUrl
}

/** The Drive file id inside a photo link written by the script. */
export const driveId = (url) => {
  const m = /\/d\/([A-Za-z0-9_-]{10,})/.exec(String(url || '')) || /[?&]id=([A-Za-z0-9_-]{10,})/.exec(String(url || ''))
  return m ? m[1] : ''
}

/* ── the questions, for labels and ordering ── */
export const formFields = registrationForm.sections.flatMap((s) => s.fields)
export const fieldLabel = (name) => {
  const f = formFields.find((x) => x.name === name)
  if (f && f.type === 'consent') return 'Consent'
  return f?.label || name
}

/** Columns for an export: submission info, then the questions in form order, then anything else. */
export const orderHeaders = (headers) => {
  const known = formFields.map((f) => f.name)
  const first = ['Submitted at', 'Confirmation code'].filter((h) => headers.includes(h))
  const inForm = known.filter((h) => headers.includes(h))
  const rest = headers.filter((h) => !first.includes(h) && !known.includes(h) && h !== 'userAgent')
  return [...first, ...inForm, ...rest]
}
export const photoFields = formFields.filter((f) => f.type === 'photo').map((f) => f.name)

/** The faculty as one value (folds “Other” into what they typed). */
export const facultyOf = (r) => (r.faculty === 'Other' ? r.faculty_other || 'Other' : r.faculty || '')

const num = (v) => {
  const n = parseInt(v, 10)
  return Number.isFinite(n) && n > 0 ? n : 0
}
export const guestsOf = (r) => ({
  friends: r.bringing_friends === 'Yes' ? num(r.friends_count) : 0,
  family: r.family_joining === 'Yes' ? num(r.family_count) : 0,
})

/** Download rows as a CSV that Excel opens cleanly (UTF-8 with BOM). */
export function downloadCsv(rows, headers, filename) {
  const esc = (v) => {
    let s = String(v ?? '')
    if (/^[=+\-@]/.test(s)) s = "'" + s // never a formula in Excel
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [headers.map((h) => esc(fieldLabel(h))).join(',')]
  rows.forEach((r) => lines.push(headers.map((h) => esc(r[h])).join(',')))
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
