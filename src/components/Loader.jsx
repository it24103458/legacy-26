import { useEffect, useRef, useState } from 'react'
import { pick } from '../lib/memories.js'
import { asset } from '../lib/asset.js'
import { setEnabled, getSoundState } from '../lib/sound.js'

/* The opening loader. Legacy ’25 photos pop up one after another around the screen in fine gold frames and
   drift away, while the gold trophy sits in the middle and the words step through the journey
   (Courage → … → Legacy). At 100% the photos clear and “Legacy ’26” appears with “Enter with sound” /
   “Enter without sound” — that click is also what lets the browser start the soundtrack. */

const PHOTOS = pick(7, 31, 12, 53, 22, 66, 40, 2, 74, 45, 59, 18)
// where each photo pops up: [left %, top %, width vw, tilt°] — desktop, then phones (kept clear of the centre)
const SPOTS = [
  [6, 10, 14, -4], [74, 8, 13, 3], [80, 44, 12, -2], [66, 72, 15, 4], [9, 58, 13, 3], [27, 77, 11, -3],
  [52, 5, 10, 2], [86, 76, 10, -4], [2, 33, 11, 2], [42, 80, 12, 3], [20, 6, 11, -2], [88, 18, 9, 3],
]
const SPOTS_M = [
  [5, 7, 40, -4], [52, 5, 42, 3], [28, 14, 38, 2], [58, 66, 38, -3], [6, 64, 42, 3], [30, 72, 36, -2],
  [2, 16, 34, 2], [60, 15, 36, -3], [10, 70, 38, 4], [54, 72, 40, -2], [20, 4, 36, 3], [40, 64, 34, -3],
]
const STEP = 0.32 // seconds between photos
const LIFE = 2 // seconds each photo is on screen
const DURATION = 5000 // counter run time (ms)

const WORDS = [
  { tag: 'Chapter 01', word: 'Courage' },
  { tag: 'Chapter 02', word: 'Growth' },
  { tag: 'Chapter 03', word: 'Belonging' },
  { tag: 'Chapter 04', word: 'Impact' },
  { tag: 'Chapter 05', word: 'Gratitude' },
  { tag: '2026', word: 'Legacy', gold: true },
]

const shouldRun = () => typeof document !== 'undefined' && document.documentElement.classList.contains('is-loading')

export default function Loader() {
  const [active] = useState(shouldRun)
  const [pct, setPct] = useState(0)
  const [stage, setStage] = useState('on') // on → ready (Enter) → off → done → gone
  const raf = useRef(0)
  const enterBtn = useRef(null)
  const timers = useRef([])

  useEffect(() => {
    if (!active) return
    // decode the photos before they pop
    const preload = PHOTOS.map(
      (p) =>
        new Promise((res) => {
          const i = new Image()
          i.onload = i.onerror = res
          i.src = p.thumb
        }),
    )
    let loaded = false
    Promise.race([Promise.all(preload), new Promise((r) => setTimeout(r, 3000))]).then(() => (loaded = true))

    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const v = Math.min(loaded ? 100 : 92, Math.round(eased * 100))
      setPct(v)
      if (v < 100) raf.current = requestAnimationFrame(tick)
      else timers.current.push(setTimeout(() => setStage('ready'), 450))
    }
    raf.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf.current)
      timers.current.forEach(clearTimeout)
    }
  }, [active])

  useEffect(() => {
    if (stage === 'ready') enterBtn.current?.focus({ preventScroll: true })
  }, [stage])

  const enter = (withSound) => {
    if (stage !== 'ready') return
    setEnabled(withSound) // runs inside the click, so the browser allows the soundtrack to start
    setStage('off')
    timers.current.push(
      setTimeout(() => {
        setStage('done')
        document.documentElement.classList.remove('is-loading')
        try {
          sessionStorage.setItem('legacy-loader', '1')
        } catch {
          /* ignore */
        }
        window.dispatchEvent(new Event('legacy:loaded'))
      }, 380),
    )
    timers.current.push(setTimeout(() => setStage('gone'), 1500))
  }

  if (!active || stage === 'gone') return null
  const wordIndex = Math.min(WORDS.length - 1, Math.floor((pct / 100) * (WORDS.length - 1) + 0.0001))
  const w = WORDS[pct >= 100 ? WORDS.length - 1 : wordIndex]
  const soundWasOff = !getSoundState().enabled

  return (
    <div
      className={`loader ${stage === 'done' ? 'is-done' : ''}`}
      role={stage === 'ready' ? 'dialog' : undefined}
      aria-label="Welcome to Legacy ’26"
      aria-busy={stage === 'on'}
    >
      <div className={`ld is-${stage === 'ready' ? 'ready' : stage === 'on' ? 'on' : 'off'}`}>
        <div className="ld__marble" aria-hidden="true" />

        <div className="ld__pops" aria-hidden="true">
          {PHOTOS.map((p, i) => {
            const [x, y, wv, r] = SPOTS[i]
            const [mx, my, mw, mr] = SPOTS_M[i]
            return (
              <figure
                key={p.id}
                className="ld__pop"
                style={{
                  '--x': `${x}%`, '--y': `${y}%`, '--w': `${wv}vw`, '--r': `${r}deg`,
                  '--mx': `${mx}%`, '--my': `${my}%`, '--mw': `${mw}vw`, '--mr': `${mr}deg`,
                  '--d': `${0.25 + i * STEP}s`, '--life': `${LIFE}s`, aspectRatio: p.w / p.h,
                }}
              >
                <img src={p.thumb} alt="" />
              </figure>
            )
          })}
        </div>

        <p className="ld__c ld__c--tl" aria-hidden="true">
          Legacy <em>’26</em>
          <br />
          <span>AIESEC in SLIIT</span>
        </p>
        <p className="ld__c ld__c--tr" aria-hidden="true">6.91° N · 79.97° E</p>
        <p className="ld__c ld__c--bl" aria-hidden="true">
          <span className="ld__n">{String(pct).padStart(3, '0')}</span>
          <span className="ld__pct">%</span>
        </p>
        <p className="ld__c ld__c--br" aria-hidden="true">
          Award ceremony
          <br />
          The stories that stay
        </p>

        <div className="ld__core">
          <img className="ld__crest" src={asset('/brand/legacy-logo2.webp')} alt="" aria-hidden="true" />
          <div className="ld__say" aria-hidden="true">
            <span className="ld__tag" key={'t' + w.word}>
              {w.tag}
            </span>
            <span className={`ld__word ${w.gold ? 'is-gold' : ''}`} key={'w' + w.word}>
              {w.word}
            </span>
          </div>
          <div className="ld__gate">
            <p className="ld__welcome">
              Legacy <em>’26</em>
            </p>
            <p className="ld__invite">An evening of stories, gratitude and gold. Best enjoyed with sound.</p>
            <div className="ld__btns">
              <button type="button" ref={enterBtn} className="btn btn--gold ld__enter" onClick={() => enter(true)} tabIndex={stage === 'ready' ? 0 : -1}>
                Enter with sound <span aria-hidden="true">♪</span>
              </button>
              <button type="button" className="ld__quiet" onClick={() => enter(false)} tabIndex={stage === 'ready' ? 0 : -1}>
                {soundWasOff ? 'Enter quietly' : 'Enter without sound'}
              </button>
            </div>
          </div>
        </div>

        <div className="ld__bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
      </div>
    </div>
  )
}
