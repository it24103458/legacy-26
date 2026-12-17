import { useEffect, useState } from 'react'
import { ScrollTrigger, scrollToEl } from '../lib/scroll.js'

/** The Story page’s chapters, top to bottom (ids are on the sections). */
export const CHAPTERS = [
  ['welcome', 'Welcome'],
  ['story', 'What is Legacy'],
  ['creed', 'The creed'],
  ['ways', 'Be part of it'],
  ['celebrate', 'What we celebrate'],
  ['relive', 'Relive ’25'],
  ['people', 'The people'],
  ['join', 'Your invitation'],
]
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/**
 * A slim gold rail on the right edge (desktop only): one diamond per chapter, the current one
 * lit with its name beside it, and a gold line that fills as you read down the page.
 */
export default function ChapterRail() {
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // the rail is only shown on wide screens: phones and tablets skip its scroll tracking altogether
    if (window.matchMedia('(max-width: 1080px)').matches) return
    const triggers = []
    // wait a frame so every section (and its pinned spacing) is laid out
    const id = requestAnimationFrame(() => {
      CHAPTERS.forEach(([cid], i) => {
        const el = document.getElementById(cid)
        if (!el) return
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && setActive(i),
          }),
        )
      })
      triggers.push(
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => setProgress(self.progress),
        }),
      )
      ScrollTrigger.refresh()
    })
    return () => {
      cancelAnimationFrame(id)
      triggers.forEach((t) => t.kill())
    }
  }, [])

  return (
    <nav className={`chr ${active > 0 ? 'is-on' : ''}`} aria-label="Chapters">
      <span className="chr__track" aria-hidden="true">
        <i style={{ transform: `scaleY(${progress})` }} />
      </span>
      <ol className="chr__list">
        {CHAPTERS.map(([cid, label], i) => (
          <li key={cid}>
            <button
              type="button"
              className={`chr__dot ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}
              onClick={() => scrollToEl('#' + cid, 0)}
              aria-current={i === active ? 'step' : undefined}
            >
              <span className="chr__label">
                <b>{ROMAN[i]}</b> {label}
              </span>
              <span className="chr__gem" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
