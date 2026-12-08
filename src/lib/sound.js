import { asset } from './asset.js'

/* ─────────────────────────────────────────────────────────────
   The site soundtrack: one looping track at a gentle background
   volume, with smooth fades. Browsers only allow sound after the
   visitor clicks, taps or presses a key, so it starts on their
   first interaction (or straight away if the browser allows it).
   The small button bottom-left mutes it; the choice is remembered.
   ───────────────────────────────────────────────────────────── */

const KEY = 'legacy-sound' // 'on' | 'off'
const VOLUME = 0.45 // background level (0–1)

let audio = null
let fadeRaf = 0
let resumeOnShow = false
const listeners = new Set()
const state = { enabled: readPref(), playing: false }

function readPref() {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}
const emit = () => listeners.forEach((fn) => fn({ ...state }))

function el() {
  if (!audio) {
    audio = new Audio(asset('/brand/soundtrack.mp3'))
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0
    audio.addEventListener('play', () => ((state.playing = true), emit()))
    audio.addEventListener('pause', () => ((state.playing = false), emit()))
  }
  return audio
}

function fadeTo(target, ms, done) {
  cancelAnimationFrame(fadeRaf)
  const a = el()
  const from = a.volume
  const t0 = performance.now()
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms)
    a.volume = Math.max(0, Math.min(1, from + (target - from) * (1 - Math.pow(1 - k, 2))))
    if (k < 1) fadeRaf = requestAnimationFrame(step)
    else if (done) done()
  }
  fadeRaf = requestAnimationFrame(step)
}

export function play() {
  const a = el()
  const p = a.play()
  if (p && p.catch) p.catch(() => armFirstGesture()) // blocked until the visitor interacts
  fadeTo(VOLUME, 1800)
}

export function pause() {
  if (!audio) return
  fadeTo(0, 700, () => audio.pause())
}

export function setEnabled(on) {
  state.enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* ignore */
  }
  if (on) play()
  else pause()
  emit()
}

/** The mute button: sound on ⇄ off. */
export const toggle = () => setEnabled(!state.playing)

export const getSoundState = () => ({ ...state })
export function subscribe(fn) {
  listeners.add(fn)
  fn({ ...state })
  return () => listeners.delete(fn)
}

/** Start the soundtrack on the visitor's first click / tap / key press (if they haven't turned it off). */
let armed = false
export function armFirstGesture() {
  if (armed) return
  armed = true
  const events = ['pointerdown', 'keydown', 'touchend']
  const go = (e) => {
    events.forEach((n) => window.removeEventListener(n, go, true))
    armed = false
    // the mute button handles its own click
    if (e.target && e.target.closest && e.target.closest('.snd')) return
    if (state.enabled && !state.playing) play()
  }
  events.forEach((n) => window.addEventListener(n, go, true))
}

// pause while the tab is in the background, carry on when the visitor comes back
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audio) return
    if (document.hidden) {
      if (!audio.paused) {
        resumeOnShow = true
        audio.pause()
      }
    } else if (resumeOnShow && state.enabled) {
      resumeOnShow = false
      audio.play().catch(() => {})
    }
  })
}
