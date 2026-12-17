import { useEffect, useRef, useState } from 'react'
import { site } from '../config/site.js'
import { lockScroll } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

/** Fades/slides its children in once when they enter the viewport. */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`rv ${inView ? 'is-in' : ''} ${className}`} style={{ '--d': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

/** Splits a line into words that rise in one after another. */
export function SplitWords({ text, className = '' }) {
  return (
    <span className={`sw ${className}`}>
      {text.split(' ').map((w, i) => (
        <span className="sw__w" key={i}>
          <span style={{ '--i': i }}>{w}</span>
        </span>
      ))}
    </span>
  )
}

/** Elegant frame used wherever a current team member's photo will go. */
/** A 360px copy of each team portrait (public/people/sm/), so phones don't download the full 720px photo. */
const smallPhoto = (src) => (/^\/people\/[^/]+\.webp$/.test(src) && !/-round\.webp$/.test(src) ? src.replace('/people/', '/people/sm/') : null)

export function PortraitFrame({ person, index = 0, large = false }) {
  const has = person && person.photo
  return (
    <div className={`portrait ${has ? '' : 'portrait--empty'}`}>
      {has ? (
        <img
          src={asset(person.photo)}
          srcSet={smallPhoto(person.photo) ? `${asset(smallPhoto(person.photo))} 360w, ${asset(person.photo)} 720w` : undefined}
          sizes={large ? '(max-width: 600px) 75vw, (max-width: 1080px) 40vw, 28vw' : '(max-width: 600px) 46vw, (max-width: 1080px) 30vw, 22vw'}
          alt={person.name}
          loading="lazy"
          decoding="async"
          // a newly added photo may not have its small copy yet: fall back to the full photo
          onError={(e) => e.currentTarget.srcset && e.currentTarget.removeAttribute('srcset')}
        />
      ) : (
        <div className="portrait__ph" aria-label="Photo coming soon">
          <span className="portrait__corner portrait__corner--tl" />
          <span className="portrait__corner portrait__corner--br" />
          <svg className="portrait__sil" viewBox="0 0 100 120" aria-hidden="true">
            <circle cx="50" cy="38" r="17" />
            <path d="M14,120 C14,86 30,70 50,70 C70,70 86,86 86,120 Z" />
          </svg>
          <span className="portrait__no">{String(index + 1).padStart(2, '0')}</span>
          <span className="portrait__soon">Portrait coming soon</span>
        </div>
      )}
    </div>
  )
}

/** Full-screen photo viewer with keyboard + swipe. */
export function Lightbox({ items, index, onClose, onIndex }) {
  const startX = useRef(0)
  useEffect(() => {
    if (index == null) return
    lockScroll(true)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
    }
  }, [index, items.length, onClose, onIndex])
  if (index == null) return null
  const item = items[index]
  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - startX.current
        if (Math.abs(dx) > 50) onIndex((index + (dx < 0 ? 1 : -1) + items.length) % items.length)
      }}
    >
      <button className="lb__close" type="button" onClick={onClose} aria-label="Close">
        Close ✕
      </button>
      <button className="lb__nav lb__nav--prev" type="button" aria-label="Previous photo" onClick={() => onIndex((index - 1 + items.length) % items.length)}>
        ←
      </button>
      <figure className="lb__fig" key={item.id}>
        <img src={item.src} alt={`Legacy ’25, photo ${item.id}`} />
      </figure>
      <button className="lb__nav lb__nav--next" type="button" aria-label="Next photo" onClick={() => onIndex((index + 1) % items.length)}>
        →
      </button>
      <p className="lb__count">
        <em>Legacy ’25</em> {String(index + 1).padStart(2, '0')} / {items.length}
      </p>
    </div>
  )
}

/** Live countdown to the ceremony, or "To be announced". */
export function Countdown() {
  const target = site.event.date ? new Date(site.event.date).getTime() : null
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!target) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [target])
  if (!target || isNaN(target)) return <strong className="cd__tba">{site.event.dateLabel || 'To be announced'}</strong>
  const diff = Math.max(0, target - now)
  const parts = [
    ['Days', Math.floor(diff / 864e5)],
    ['Hours', Math.floor(diff / 36e5) % 24],
    ['Min', Math.floor(diff / 6e4) % 60],
    ['Sec', Math.floor(diff / 1e3) % 60],
  ]
  return (
    <div className="cd" role="timer" aria-label="Time until Legacy ’26">
      {parts.map(([l, v]) => (
        <span className="cd__u" key={l}>
          <b>{String(v).padStart(2, '0')}</b>
          <small>{l}</small>
        </span>
      ))}
    </div>
  )
}

export const eventDateText = () => {
  if (!site.event.date) return site.event.dateLabel || 'To be announced'
  const d = new Date(site.event.date)
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * A statement that lights up word by word as you scroll past it (animated in the section's useGSAP
 * via the `.scw` spans). `lead` is set in the normal style, `em` in gold italic.
 */
export function ScrollWords({ as: Tag = 'h2', lead = '', em = '', className = '', ...rest }) {
  const words = (s, k) =>
    s
      .split(' ')
      .filter(Boolean)
      .map((w, i) => (
        <span className="scw" key={k + i}>
          {w}{' '}
        </span>
      ))
  return (
    <Tag className={`sct ${className}`} aria-label={`${lead} ${em}`.trim()} {...rest}>
      <span aria-hidden="true">{words(lead, 'l')}</span>
      {em && <em aria-hidden="true">{words(em, 'e')}</em>}
    </Tag>
  )
}
