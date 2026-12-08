import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, scrollToEl } from '../lib/scroll.js'
import { memories } from '../lib/memories.js'
import { site } from '../config/site.js'
import { asset } from '../lib/asset.js'

/* Like the AIESEC in SLIIT hero: drifting columns of real photos around a
   centre card. Scrolling opens the card into a full-screen portal — here it
   plays the Legacy logo-reveal film and lands on the line “every road led us here”. */

const ORDER = [7, 1, 31, 12, 44, 53, 5, 22, 66, 18, 40, 4, 28, 57, 9, 35, 62, 14, 71, 48, 2, 26, 80, 16, 39, 84, 10, 60, 45, 19]

function buildColumns(n) {
  const list = ORDER.map((id) => memories.find((m) => m.id === id)).filter(Boolean)
  const cols = Array.from({ length: n }, () => [])
  list.forEach((m, i) => cols[i % n].push(m))
  return cols
}

export default function Hero() {
  const root = useRef(null)
  const video = useRef(null)
  const [cols, setCols] = useState(() => buildColumns(typeof window !== 'undefined' && window.innerWidth < 800 ? 3 : 5))
  const [ready, setReady] = useState(() => !document.documentElement.classList.contains('is-loading'))

  useEffect(() => {
    const onResize = () => {
      const n = window.innerWidth < 800 ? 3 : 5
      setCols((c) => (c.length === n ? c : buildColumns(n)))
    }
    const onLoaded = () => setReady(true)
    window.addEventListener('resize', onResize)
    window.addEventListener('legacy:loaded', onLoaded)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('legacy:loaded', onLoaded)
    }
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tracks = gsap.utils.toArray('.ih__track')
        const mid = Math.floor(tracks.length / 2)
        const st = { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 }

        tracks.forEach((t, i) => {
          const dir = i % 2 === 0 ? -1 : 1
          const amp = i === mid ? 26 : 16 + (i % 3) * 4
          gsap.fromTo(t, { yPercent: dir < 0 ? 0 : -amp }, { yPercent: dir < 0 ? -amp : 0, ease: 'none', scrollTrigger: st })
        })

        let played = false
        const tl = gsap.timeline({
          scrollTrigger: {
            ...st,
            onUpdate: (self) => {
              const v = video.current
              if (!v) return
              if (self.progress > 0.36 && !played) {
                played = true
                v.currentTime = 0
                v.play().catch(() => {})
              } else if (self.progress < 0.2 && played) {
                played = false
                v.pause()
              }
            },
          },
        })
        tl.to('.ih__hint', { autoAlpha: 0, duration: 0.04 }, 0.01)
          .to('.ih__card-copy', { autoAlpha: 0, y: -30, duration: 0.1, ease: 'power1.in' }, 0.06)
          .to(root.current, { '--open': 1, duration: 0.36, ease: 'power2.inOut' }, 0.08)
          .to('.ih__grid', { scale: 1.12, autoAlpha: 0.35, duration: 0.36, ease: 'power2.in' }, 0.08)
          .fromTo('.ih__film', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.3)
          .to('.ih__film', { autoAlpha: 0.16, scale: 1.08, duration: 0.12 }, 0.56)
          .fromTo('.ih__line', { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, stagger: 0.05, duration: 0.14, ease: 'power3.out' }, 0.6)
          .fromTo('.ih__open-foot', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.78)
          .to('.ih__open', { autoAlpha: 0, duration: 0.08 }, 0.96)
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(root.current, { '--open': 0 })
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [cols.length] },
  )

  return (
    <section className={`ih ${ready ? 'is-in' : ''}`} id="welcome" ref={root} aria-label="Welcome to Legacy ’26">
      <div className="ih__stage">
        <div className="ih__grid" aria-hidden="true">
          {cols.map((col, ci) => (
            <div className="ih__col" key={ci} style={{ '--ci': ci }}>
              <div className="ih__track">
                {[...col, ...col].map((m, i) => (
                  <figure className="ih__ph" key={i} style={{ '--ar': m.w / m.h }}>
                    <img src={m.thumb} alt="" decoding="async" fetchpriority={i < 3 ? 'high' : 'low'} />
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="ih__portal">
          <div className="ih__marble" aria-hidden="true" />
          <video
            ref={video}
            className="ih__film"
            src={asset('/brand/legacy-logo-reveal.mp4')}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
          />

          <div className="ih__card-copy">
            <p className="ih__kicker">{site.org} · Award Ceremony</p>
            <h1 className="ih__title">
              <span>Legacy</span>
              <em>’26</em>
            </h1>
            <p className="ih__sub">
              A night for the moments that made us, the people who shaped us, and the stories that stay.
            </p>
            <button type="button" className="ih__more" onClick={() => scrollToEl('#story', 0)}>
              Discover the story <span aria-hidden="true">↓</span>
            </button>
          </div>

          <div className="ih__open">
            <h2 className="ih__open-title">
              <span className="ih__mask">
                <span className="ih__line">Somehow,</span>
              </span>
              <span className="ih__mask">
                <span className="ih__line ih__line--gold">every road</span>
              </span>
              <span className="ih__mask">
                <span className="ih__line">led us here.</span>
              </span>
            </h2>
            <p className="ih__open-foot">Everything led to Legacy</p>
          </div>
        </div>

        <p className="ih__hint" aria-hidden="true">
          <span>Scroll</span>
          <i />
        </p>
      </div>
    </section>
  )
}
