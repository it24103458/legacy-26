import { useEffect, useRef, useState } from 'react'
import { pick } from '../lib/memories.js'
import { asset } from '../lib/asset.js'
import { getSoundState, play } from '../lib/sound.js'

/* The opening loader — “every road led us here”.
   Fine gold roads draw in from every edge of the screen and meet in the middle, at a gold medallion.
   Memories ride along the roads, in small gold-rimmed rounds, and dissolve into the medallion; inside it,
   more Legacy ’25 memories turn over like a lens while the ring fills and the count climbs to ’26.
   When the roads arrive, the memories give way to the trophy, and the night parts like a curtain. */

// turn over inside the medallion — always ending on the awards themselves, just before the trophy appears
const FIRST = { id: 'first', thumb: asset('/brand/loader-first.webp'), w: 720, h: 1031 } // always the opening photo
const PHOTOS = [FIRST, ...pick(31, 12, 53, 22, 66, 87, 40, 2, 74, 45, 59, 18, 20)]
const AWARDS_AT = 0.8 // the awards photo holds from here until the trophy
const RIDE_A = pick(1, 14, 30, 42, 55, 68, 79, 21) // ride the tip of each road as it draws in
const RIDE_B = pick(6, 13, 27, 36, 48, 57, 62, 71) // a second wave along the finished roads
const ALL = [...PHOTOS, ...RIDE_A, ...RIDE_B]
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
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export default function Loader() {
  const [active] = useState(shouldRun)
  const [tall] = useState(() => typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.1)
  const [p, setP] = useState(0) // 0 → 1
  const [stage, setStage] = useState('on') // on → arrive → part → gone
  const raf = useRef(0)
  const paths = useRef([])
  const timers = useRef([])

  useEffect(() => {
    if (!active) return
    const preload = ALL.map(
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
  const photo = p >= AWARDS_AT ? PHOTOS.length - 1 : Math.floor((p / AWARDS_AT) * (PHOTOS.length - 1))
  const lit = Math.round(clamp01((p - 0.15) / 0.75) * LINE.length)
  const roads = tall ? ROADS_TALL : ROADS
  const R = tall ? 74 : 54 // radius of a travelling photo, in stage units

  // a photo riding a road: t = how far along (0 = off-screen edge, 1 = the medallion)
  const rider = (ph, i, t, key) => {
    const el = paths.current[i]
    if (!ph || !el || t <= 0.02 || t >= 0.97) return null
    const pt = el.getPointAtLength(t * el.getTotalLength())
    const sc = 1 - 0.55 * smooth(0.55, 0.95, t)
    const op = Math.min(1, t / 0.08) * (1 - smooth(0.78, 0.96, t))
    return (
      <g key={key} className="lg__rider" transform={`translate(${pt.x} ${pt.y}) scale(${sc})`} opacity={op}>
        <image href={ph.thumb} x={-R} y={-R} width={R * 2} height={R * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#lgDot)" />
        <circle r={R} className="lg__rider-rim" />
      </g>
    )
  }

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
            <clipPath id="lgDot">
              <circle r={R} />
            </clipPath>
          </defs>
          {roads.map((d, i) => {
            const f = clamp01(p * 1.18 - (i % 4) * 0.045)
            return (
              <path
                key={i}
                ref={(el) => (paths.current[i] = el)}
                d={d}
                pathLength="1"
                className="lg__road"
                style={{ strokeDashoffset: 1 - f }}
              />
            )
          })}
          {roads.map((_, i) => rider(RIDE_B[i % RIDE_B.length], i, easeInOut(clamp01((p - 0.34 - (i % 4) * 0.035) / 0.56)), 'b' + i))}
          {roads.map((_, i) => rider(RIDE_A[i % RIDE_A.length], i, clamp01(p * 1.18 - (i % 4) * 0.045), 'a' + i))}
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
