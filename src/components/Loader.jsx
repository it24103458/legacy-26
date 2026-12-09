import { useEffect, useRef, useState } from 'react'
import { pick } from '../lib/memories.js'
import { asset } from '../lib/asset.js'
import { getSoundState, play } from '../lib/sound.js'

/* The opening loader — “every road led us here”.
   Fine gold roads draw in from every edge of the screen and meet in the middle, at a gold medallion.
   Inside it, Legacy ’25 memories turn over like a lens while the ring fills and the count climbs to ’26.
   When the roads arrive, the memories give way to the trophy, and the night parts like a curtain. */

const PHOTOS = pick(7, 31, 12, 53, 22, 66, 40, 2, 74)
const DURATION = 4600 // ms from first line to arrival
const LINE = 'Every road led us here'

// the roads: start off-screen at the edges and curve into the centre (800, 450) of a 1600×900 stage
const ROADS = [
  'M-40 120 C 300 160, 520 420, 800 450',
  'M-40 760 C 260 700, 560 520, 800 450',
  'M1640 90 C 1300 200, 1060 400, 800 450',
  'M1640 820 C 1340 700, 1020 520, 800 450',
  'M420 -40 C 470 200, 640 380, 800 450',
  'M1220 940 C 1150 700, 960 520, 800 450',
  'M-40 450 C 240 470, 520 440, 800 450',
  'M1640 450 C 1360 420, 1080 470, 800 450',
]

// the same idea for tall (phone) screens: a 900×1600 stage, meeting at (450, 800)
const ROADS_TALL = [
  'M-40 160 C 120 420, 300 640, 450 800',
  'M940 120 C 780 420, 600 660, 450 800',
  'M-40 1480 C 140 1180, 320 940, 450 800',
  'M940 1240 C 780 1040, 600 880, 450 800',
  'M300 -40 C 330 300, 420 560, 450 800',
  'M-40 1100 C 160 980, 320 860, 450 800',
  'M-40 800 C 160 760, 300 830, 450 800',
  'M940 800 C 740 840, 600 770, 450 800',
]

const shouldRun = () => typeof document !== 'undefined' && document.documentElement.classList.contains('is-loading')
const clamp01 = (v) => Math.max(0, Math.min(1, v))

export default function Loader() {
  const [active] = useState(shouldRun)
  const [tall] = useState(() => typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.1)
  const [p, setP] = useState(0) // 0 → 1
  const [stage, setStage] = useState('on') // on → arrive → part → gone
  const raf = useRef(0)
  const timers = useRef([])

  useEffect(() => {
    if (!active) return
    const preload = PHOTOS.map(
      (ph) =>
        new Promise((res) => {
          const i = new Image()
          i.onload = i.onerror = res
          i.src = ph.thumb
        }),
    )
    let loaded = false
    Promise.race([Promise.all(preload), new Promise((r) => setTimeout(r, 3000))]).then(() => (loaded = true))

    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const v = Math.min(loaded ? 1 : 0.92, eased)
      setP(v)
      if (v < 1) raf.current = requestAnimationFrame(tick)
      else finish()
    }
    // the roads arrive: the trophy appears in the medallion, holds a beat, then the night parts
    function finish() {
      setStage('arrive')
      timers.current.push(
        setTimeout(() => {
          setStage('part')
          document.documentElement.classList.remove('is-loading')
          window.dispatchEvent(new Event('legacy:loaded'))
          // try to start the soundtrack; if the browser blocks it, it starts on the first click / tap
          if (getSoundState().enabled) play()
        }, 1500),
      )
      timers.current.push(setTimeout(() => setStage('gone'), 2900))
    }
    raf.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf.current)
      timers.current.forEach(clearTimeout)
    }
  }, [active])

  if (!active || stage === 'gone') return null

  const count = Math.round(p * 26)
  const photo = Math.min(PHOTOS.length - 1, Math.floor(p * PHOTOS.length))
  const lit = Math.round(clamp01((p - 0.15) / 0.75) * LINE.length)

  return (
    <div className={`lg is-${stage}`} aria-hidden="true">
      <div className="lg__half lg__half--t" />
      <div className="lg__half lg__half--b" />

      <div className="lg__body">
        <p className="lg__kicker">
          AIESEC in SLIIT <i /> Award Ceremony 2026
        </p>

        <svg className="lg__roads" viewBox={tall ? '0 0 900 1600' : '0 0 1600 900'} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="lgFade" cx={tall ? 450 : 800} cy={tall ? 800 : 450} r="900" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#f6e2a0" />
              <stop offset="0.45" stopColor="#d4af37" />
              <stop offset="1" stopColor="#af8951" stopOpacity="0.15" />
            </radialGradient>
          </defs>
          {(tall ? ROADS_TALL : ROADS).map((d, i) => {
            const f = clamp01(p * 1.18 - (i % 4) * 0.045)
            return (
              <path
                key={i}
                d={d}
                pathLength="1"
                className="lg__road"
                style={{ strokeDashoffset: 1 - f }}
              />
            )
          })}
        </svg>

        <div className="lg__medal">
          <svg className="lg__ring" viewBox="0 0 200 200">
            <circle className="lg__ring-track" cx="100" cy="100" r="96" />
            <circle className="lg__ring-fill" cx="100" cy="100" r="96" pathLength="1" style={{ strokeDashoffset: 1 - p }} />
          </svg>
          <div className="lg__lens">
            {PHOTOS.map((ph, i) => (
              <img key={ph.id} src={ph.thumb} alt="" className={i === photo ? 'is-on' : ''} />
            ))}
            <img className="lg__crest" src={asset('/brand/legacy-logo2.webp')} alt="" />
          </div>
        </div>

        <div className="lg__foot">
          <p className="lg__count">
            <span className="lg__apos">’</span>
            {String(count).padStart(2, '0')}
          </p>
          <p className="lg__line">
            {LINE.split('').map((ch, i) => (
              <span key={i} className={i < lit ? 'is-lit' : ''}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}
