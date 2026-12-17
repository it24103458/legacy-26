import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
if (import.meta.env.DEV && typeof window !== 'undefined') window.__ST = ScrollTrigger

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis = null

// phones and tablets keep their own native (momentum) scrolling: smooth-scroll libraries only add touch listeners
// and class changes that make iOS scrolling heavier, without changing how a touch scroll feels
const touchOnly = () => typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches

// re-measure every scroll animation once the loader has gone and whenever the page grows or shrinks
// (lazy images, fonts), so nothing is left half-played or waiting at a stale scroll position
if (typeof window !== 'undefined') {
  window.addEventListener('legacy:loaded', () => requestAnimationFrame(() => ScrollTrigger.refresh()))
  let t = 0
  let lastH = 0
  const ro = new ResizeObserver(() => {
    const h = document.body.scrollHeight
    if (Math.abs(h - lastH) < 2) return
    lastH = h
    clearTimeout(t)
    t = setTimeout(() => ScrollTrigger.refresh(), 250)
  })
  if (document.body) ro.observe(document.body)
  else window.addEventListener('DOMContentLoaded', () => ro.observe(document.body))
}

export function startSmoothScroll() {
  if (lenis || reducedMotion() || touchOnly()) return lenis
  // a long, soft expo glide — scrolling feels unhurried
  lenis = new Lenis({ duration: 1.35, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  // the mouse wheel must not move the page behind the loading screen
  if (document.documentElement.classList.contains('is-loading')) {
    lenis.stop()
    window.addEventListener('legacy:loaded', () => lenis && lenis.start(), { once: true })
  }
  gsap.ticker.add((time) => lenis && lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo({ top: 0, behavior: immediate ? 'instant' : 'smooth' })
}

export function scrollToEl(target, offset = -90) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(el, { offset, duration: 1.4 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }
}

export function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start()
  document.documentElement.classList.toggle('is-locked', on)
}

export { gsap, ScrollTrigger }
