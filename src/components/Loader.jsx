import { useEffect, useRef, useState } from 'react'
import { pick } from '../lib/memories.js'

/* The opening loader — same anatomy as the AIESEC in SLIIT one (corner labels,
   counting percentage, gold bar, a stack of photos landing one by one, a word
   that changes with every photo) re-cut for Legacy: midnight marble, gold,
   and last year’s ceremony photos. */

const PHOTOS = pick(7, 31, 12, 53, 22, 66, 40)
const WORDS = [
  { tag: 'Chapter 01', word: 'Courage' },
  { tag: 'Chapter 02', word: 'Growth' },
  { tag: 'Chapter 03', word: 'Belonging' },
  { tag: 'Chapter 04', word: 'Impact' },
  { tag: 'Chapter 05', word: 'Gratitude' },
  { tag: '2026', word: 'Legacy', gold: true },
]
const DURATION = 3400

const shouldRun = () => typeof document !== 'undefined' && document.documentElement.classList.contains('is-loading')

export default function Loader() {
  const [active] = useState(shouldRun)
  const [pct, setPct] = useState(0)
  const [stage, setStage] = useState('on') // on → off → done → gone
  const [count, setCount] = useState(0) // photos landed
  const raf = useRef(0)

  useEffect(() => {
    if (!active) return
    // Make sure the first photos are actually decoded before we count up.
    const preload = PHOTOS.map(
      (p) =>
        new Promise((res) => {
          const i = new Image()
          i.onload = i.onerror = res
          i.src = p.thumb
        }),
    )
    let loaded = false
    Promise.race([Promise.all(preload), new Promise((r) => setTimeout(r, 2500))]).then(() => (loaded = true))

    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION)
      // ease-in-out, and hold at 92% until images are ready
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const cap = loaded ? 100 : 92
      const v = Math.min(cap, Math.round(eased * 100))
      setPct(v)
      setCount(Math.min(PHOTOS.length, Math.floor(eased * PHOTOS.length * 1.05) + 1))
      if (v < 100) raf.current = requestAnimationFrame(tick)
      else finish()
    }
    raf.current = requestAnimationFrame(tick)

    let timers = []
    function finish() {
      timers.push(setTimeout(() => setStage('off'), 420))
      timers.push(
        setTimeout(() => {
          setStage('done')
          document.documentElement.classList.remove('is-loading')
          try {
            sessionStorage.setItem('legacy-loader', '1')
          } catch {
            /* ignore */
          }
          window.dispatchEvent(new Event('legacy:loaded'))
        }, 780),
      )
      timers.push(setTimeout(() => setStage('gone'), 1800))
    }
    return () => {
      cancelAnimationFrame(raf.current)
      timers.forEach(clearTimeout)
    }
  }, [active])

  if (!active || stage === 'gone') return null
  const wordIndex = Math.min(WORDS.length - 1, Math.max(0, count - 1))
  const w = WORDS[wordIndex]

  return (
    <div className={`loader ${stage === 'done' ? 'is-done' : ''}`} aria-hidden="true">
      <div className={`ld ${stage === 'on' ? 'is-on' : 'is-off'}`}>
        <div className="ld__marble" />
        <p className="ld__c ld__c--tl">
          Legacy <em>’26</em>
          <br />
          <span>AIESEC in SLIIT</span>
        </p>
        <p className="ld__c ld__c--tr">6.91° N · 79.97° E</p>
        <p className="ld__c ld__c--bl">
          <span className="ld__n">{String(pct).padStart(3, '0')}</span>
          <span className="ld__pct">%</span>
        </p>
        <p className="ld__c ld__c--br">
          Award ceremony
          <br />
          The stories that stay
        </p>

        <div className="ld__stack">
          {PHOTOS.map((p, i) => (
            <figure
              key={p.id}
              className={`ld__ph ${i < count ? 'is-in' : ''}`}
              style={{ '--r': `${[-7, 5, -3, 8, -5, 3, -1][i]}deg`, '--x': `${[-6, 8, -3, 5, -8, 2, 0][i]}px`, zIndex: i }}
            >
              <img src={p.thumb} alt="" />
            </figure>
          ))}
        </div>

        <div className="ld__say">
          <span className="ld__tag" key={'t' + wordIndex}>
            {w.tag}
          </span>
          <span className={`ld__word ${w.gold ? 'is-gold' : ''}`} key={'w' + wordIndex}>
            {w.word}
          </span>
        </div>

        <div className="ld__bar">
          <i style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
      </div>
    </div>
  )
}
