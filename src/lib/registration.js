import { site } from '../config/site.js'

/** 'soon' | 'open' | 'closed' (see site.js → registration.status) */
export const regStatus = () => site.registration.status || (site.registration.open === false ? 'closed' : 'open')
export const regSoon = () => regStatus() === 'soon'
/** The label for a Register button: the normal one, or the “opening soon” one while registration isn’t open yet. */
export const registerLabel = (label, soon = 'Registration opening soon') => (regSoon() ? soon : label)

/** Resize + re-encode a photo in the browser so uploads stay small and fast. */
export async function compressImage(file, { maxSide = 1600, quality = 0.85 } = {}) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('This file could not be read as an image. Try a JPG or PNG.'))
      i.src = url
    })
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.round(img.naturalWidth * scale)
    const h = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    return { dataUrl, width: w, height: h, bytes: Math.round((dataUrl.length * 3) / 4) }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Short, readable confirmation code, e.g. LG26-7KQ4M */
export function makeCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(5))
  return 'LG26-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

/**
 * Sends a registration to the Google Apps Script web app (Google Sheet + Drive).
 * payload = { code, fields: {name: value}, photos: {fieldName: [{dataUrl, name}]}}
 * Without an endpoint configured, it stores the submission locally (preview mode).
 */
export async function submitRegistration(payload) {
  const endpoint = site.registration.endpoint
  if (!endpoint) {
    await new Promise((r) => setTimeout(r, 1400))
    try {
      const key = 'legacy-preview-registrations'
      const list = JSON.parse(localStorage.getItem(key) || '[]')
      list.push({ ...payload, photos: Object.keys(payload.photos), savedAt: new Date().toISOString() })
      localStorage.setItem(key, JSON.stringify(list))
    } catch {
      /* storage might be unavailable — preview mode only */
    }
    return { ok: true, code: payload.code, preview: true }
  }

  // text/plain keeps this a "simple" request, so Apps Script accepts it without a CORS preflight.
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, userAgent: navigator.userAgent, submittedAt: new Date().toISOString() }),
  })
  let data
  try {
    data = await res.json()
  } catch {
    throw new Error('The server sent an unexpected reply. Please try again in a moment.')
  }
  if (!data.ok) throw new Error(data.error || 'We couldn’t save your registration. Please try again.')
  return data
}
