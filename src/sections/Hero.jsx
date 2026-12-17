import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger, scrollToEl } from '../lib/scroll.js'
import { memories } from '../lib/memories.js'
import { site } from '../config/site.js'
import { asset } from '../lib/asset.js'
import { focalOf } from '../data/focal.js'

/* Like the AIESEC in SLIIT hero: drifting columns of real photos around a
   centre card. Scrolling opens the card into a full-screen portal — here it
   plays the Legacy logo-reveal film and lands on the line “every road led us here”. */

/* Where the finished logo sits in the film’s last frame (fractions of the 1280×720 frame), and where the
   same artwork sits inside legacy-logo.webp (900×1133). Used to lay the transparent logo exactly over the
   film, so it can then lift forward in front of everything — including the header. */
const FILM_LOGO = { x0: 421 / 1280, y0: 57 / 720, x1: 858 / 1280, y1: 615 / 720 }
const PNG_LOGO = { w: 900, h: 1133, x0: 24, y0: 31, x1: 879, y1: 1107 }

/** The rectangle the video picture actually occupies on screen (accounts for object-fit). */
function videoContentRect(v) {
  const r = v.getBoundingClientRect()
  const ar = (v.videoWidth || 1280) / (v.videoHeight || 720)
  const fit = getComputedStyle(v).objectFit
  if (fit !== 'cover' && fit !== 'contain') return { x: r.left, y: r.top, w: r.width, h: r.height }
  const useWidth = fit === 'cover' ? r.width / r.height > ar : r.width / r.height < ar
  const w = useWidth ? r.width : r.height * ar
  const h = useWidth ? r.width / ar : r.height
  return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w, h }
}

const ORDER = [7, 1, 31, 12, 44, 53, 5, 22, 66, 18, 40, 4, 28, 57, 88, 35, 62, 14, 71, 48, 2, 26, 80, 16, 39, 84, 10, 60, 45, 19]

function buildColumns(n) {
  const list = ORDER.map((id) => memories.find((m) => m.id === id)).filter(Boolean)
  const cols = Array.from({ length: n }, () => [])
  list.forEach((m, i) => cols[i % n].push(m))
  return cols
}

export default function Hero() {
  const root = useRef(null)
  const video = useRef(null)
  const pop = useRef(null)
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
        // ends when the sticky stage lets go (on iPhones the stage is taller than the window while the toolbar shows)
        const stage = root.current.querySelector('.ih__stage')
        const st = { trigger: root.current, start: 'top top', end: () => `bottom top+=${stage.offsetHeight}`, scrub: 0.6, invalidateOnRefresh: true }

        // the beams and drifting dust stop animating once the hero is off screen
        const offscreen = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => root.current?.classList.toggle('is-off', !self.isActive),
        })

        // phones: start fetching the film once the loader has finished, so it is ready when the card opens
        const warm = () => window.matchMedia('(hover: none)').matches && video.current?.load()
        if (document.documentElement.classList.contains('is-loading')) window.addEventListener('legacy:loaded', warm, { once: true })
        else warm()

        tracks.forEach((t, i) => {
          const dir = i % 2 === 0 ? -1 : 1
          const amp = i === mid ? 26 : 16 + (i % 3) * 4
          gsap.fromTo(t, { yPercent: dir < 0 ? 0 : -amp }, { yPercent: dir < 0 ? -amp : 0, ease: 'none', scrollTrigger: st })
        })

        // phones: the middle column peeks out in the thin band between the header and the card. Line it up so
        // the face of the photo there sits in the middle of that band, instead of a body with its head cut off
        // under the header (layout maths, so the intro animation doesn't affect it).
        const alignMid = () => {
          const t = tracks[mid]
          if (!t) return
          gsap.set(t, { y: 0 })
          if (tracks.length !== 3) return
          const vh = window.innerHeight
          const ch = parseFloat(getComputedStyle(root.current).getPropertyValue('--ch')) || 62 // card height, vh
          const bandTop = document.querySelector('.hd')?.offsetHeight || 64
          const bandBottom = (vh - (vh * ch) / 100) / 2
          const target = (bandTop + bandBottom) / 2
          const shift = (t.parentElement?.offsetTop || 0) + ((gsap.getProperty(t, 'yPercent') || 0) / 100) * t.offsetHeight
          for (const f of t.querySelectorAll('.ih__ph')) {
            const top = f.offsetTop + shift
            if (top + f.offsetHeight > bandTop + 20) {
              const face = top + (focalOf(Number(f.dataset.id))[1] / 100) * f.offsetHeight
              gsap.set(t, { y: target - face })
              break
            }
          }
        }
        alignMid()
        window.addEventListener('resize', alignMid)

        let played = false
        let progress = 0
        let stall = 0
        const showStill = () => {
          const v = video.current
          if (v && v.poster.indexOf('legacy-film-last') < 0) v.poster = asset('/brand/legacy-film-last.webp')
        }
        let closed = false // the closing line is showing
        const CLOSE_AT = 0.55

        // once the film has settled on the logo, lay the real logo over it and let it lift forward
        const updatePop = () => {
          const v = video.current
          const img = pop.current
          if (!v || !img) return
          const settled = played && v.duration && v.currentTime >= v.duration - 0.35
          const on = settled && !closed && progress >= 0.4
          if (on) {
            const c = videoContentRect(v)
            const lh = (FILM_LOGO.y1 - FILM_LOGO.y0) * c.h
            const s = lh / (PNG_LOGO.y1 - PNG_LOGO.y0)
            const cx = c.x + ((FILM_LOGO.x0 + FILM_LOGO.x1) / 2) * c.w
            img.style.width = `${PNG_LOGO.w * s}px`
            img.style.height = `${PNG_LOGO.h * s}px`
            img.style.left = `${cx - ((PNG_LOGO.x0 + PNG_LOGO.x1) / 2) * s}px`
            img.style.top = `${c.y + FILM_LOGO.y0 * c.h - PNG_LOGO.y0 * s}px`
          }
          img.classList.toggle('is-up', !!on)
          root.current?.classList.toggle('is-pop', !!on)
        }
        const v0 = video.current
        v0?.addEventListener('timeupdate', updatePop)
        v0?.addEventListener('ended', updatePop)
        window.addEventListener('resize', updatePop)

        /* “Somehow, every road led us here.” is not scrubbed: one scroll past the logo and it plays in full,
           on its own clock — the film steps back, the lines rise out of soft focus, then the caption settles. */
        const closing = gsap.timeline({
          paused: true,
          // back out of the closing line: re-render the scroll timeline so film and stage match the scroll again
          onReverseComplete: () => {
            const t = tl.time()
            tl.time(tl.duration(), true).time(t, true)
          },
        })
        closing
          .to('.ih__film', { autoAlpha: 0.45, scale: 1.06, duration: 1.1, ease: 'power2.inOut' }, 0)
          .to('.ih__stagebg', { autoAlpha: 0.25, duration: 1.1, ease: 'power2.inOut' }, 0)
          .fromTo('.ih__scrim', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power1.inOut' }, 0)
          .fromTo(
            '.ih__line',
            { yPercent: 115, autoAlpha: 0, filter: 'blur(10px)' },
            { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', stagger: 0.16, duration: 1.15, ease: 'expo.out' },
            0.25,
          )
          .fromTo(
            '.ih__open-foot',
            { autoAlpha: 0, letterSpacing: '0.62em' },
            { autoAlpha: 1, letterSpacing: '0.3em', duration: 1.2, ease: 'power3.out' },
            0.85,
          )
        const setClosed = (on) => {
          if (on === closed) return
          closed = on
          const v = video.current
          // arriving before the film has finished (fast scrolling): jump to the finished logo first
          if (on && v && !v.duration) showStill()
          if (on && v && v.duration && v.currentTime < v.duration - 0.4) {
            v.currentTime = v.duration - 0.05
            v.pause()
          }
          if (on) closing.timeScale(1).play()
          else closing.timeScale(1.8).reverse()
          updatePop()
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            ...st,
            onUpdate: (self) => {
              const v = video.current
              if (!v) return
              if (self.progress > 0.26 && !played) {
                played = true
                v.currentTime = 0
                // iPhones in Low Power Mode, and some browsers, refuse to play the film (or it stalls on mobile data):
                // then the film's poster becomes its finished frame, so the logo still shows instead of empty navy
                clearTimeout(stall)
                stall = setTimeout(() => v.paused || v.readyState < 3 ? showStill() : null, 2500)
                v.play().catch(showStill)
              } else if (self.progress < 0.14 && played) {
                played = false
                v.pause()
              }
            },
          },
          // follow the (smoothed) animation itself, so the logo is placed against the film's settled position
          onUpdate: () => {
            progress = tl.progress()
            setClosed(progress >= CLOSE_AT)
            updatePop()
          },
        })
        tl.to('.ih__hint', { autoAlpha: 0, duration: 0.04 }, 0.01)
          .to('.ih__card-copy', { autoAlpha: 0, y: -30, duration: 0.1, ease: 'power1.in' }, 0.04)
          .to(root.current, { '--open': 1, duration: 0.3, ease: 'power2.inOut' }, 0.05)
          .to('.ih__grid', { scale: 1.12, autoAlpha: 0.35, duration: 0.3, ease: 'power2.in' }, 0.05)
          // the portal opens onto a stage that matches the film, so the film appears seamlessly
          .fromTo('.ih__stagebg', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'power1.inOut' }, 0.07)
          .fromTo('.ih__film', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.22)
          .to('.ih__open', { autoAlpha: 0, duration: 0.06 }, 0.94)

        return () => {
          v0?.removeEventListener('timeupdate', updatePop)
          v0?.removeEventListener('ended', updatePop)
          window.removeEventListener('resize', updatePop)
          window.removeEventListener('resize', alignMid)
          clearTimeout(stall)
          offscreen.kill()
          window.removeEventListener('legacy:loaded', warm)
          closing.kill()
          pop.current?.classList.remove('is-up')
          root.current?.classList.remove('is-pop')
        }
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
                  <figure className="ih__ph" key={i} data-id={m.id} style={{ '--ar': m.w / m.h }}>
                    <img src={m.thumb} alt="" decoding="async" fetchpriority={i < 3 ? 'high' : 'low'} />
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="ih__portal">
          <div className="ih__marble" aria-hidden="true" />
          <div className="ih__stagebg" aria-hidden="true">
            <i className="ih__beams" />
            <i className="ih__dust" />
            <i className="ih__dust ih__dust--far" />
          </div>
          <div className="ih__filmwrap" aria-hidden="true">
            <video
              ref={video}
              className="ih__film"
              src={asset('/brand/legacy-logo-reveal.mp4')}
              poster={asset('/brand/legacy-film-first.webp')}
              muted
              playsInline
              preload="auto"
            />
          </div>
          <div className="ih__scrim" aria-hidden="true" />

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
      {createPortal(
        <img ref={pop} className="ih-pop" src={asset('/brand/legacy-logo.webp')} alt="" aria-hidden="true" />,
        document.body,
      )}
    </section>
  )
}
