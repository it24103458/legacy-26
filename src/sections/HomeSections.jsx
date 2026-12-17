import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../lib/scroll.js'
import { pick, memories } from '../lib/memories.js'
import { TLink } from '../components/Transition.jsx'
import { AwardsLink } from '../components/Nav.jsx'
import { Reveal, PortraitFrame, Countdown, ScrollWords } from '../components/ui.jsx'
import { people } from '../config/people.js'
import { site } from '../config/site.js'
import { asset } from '../lib/asset.js'
import { focalOf } from '../data/focal.js'
import { registerLabel } from '../lib/registration.js'

const motionOK = '(prefers-reduced-motion: no-preference)'
const isPhone = () => typeof window !== 'undefined' && window.innerWidth < 600

/** Scroll end for a section with a sticky stage: the moment the stage lets go of the screen. On iPhones the stage
 *  (100vh) is taller than the visible window while the toolbar shows, so 'bottom bottom' would end too late. */
const stickyEnd = (stage) => () => `bottom top+=${stage.offsetHeight}`

/** Words of a <ScrollWords> statement brighten one after another as it moves up the screen. */
const lightUpWords = (selector) =>
  gsap.utils.toArray(selector).forEach((el) => {
    gsap.fromTo(
      el.querySelectorAll('.scw'),
      { opacity: 0.14 },
      { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 } },
    )
  })

/* ── Marquee ─────────────────────────────────────────────── */
export function Marquee() {
  const line = (
    <span>
      You didn’t know it would feel like home <b>✦</b> All those moments led to this <b>✦</b> This is our legacy <b>✦</b>
    </span>
  )
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq__track">
        {line}
        {line}
      </div>
    </div>
  )
}

/* ── Creed: big kinetic words, pinned (like “Youth become leaders”) ── */
const CREED = [
  ['An award', 'honours', 'a moment.'],
  ['A legacy', 'honours', 'the journey.'],
]
export function Creed() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: 'top 35%',
            end: stickyEnd(root.current.querySelector('.creed__stage')),
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        })
        const a = gsap.utils.toArray('.creed__set--a .creed__l')
        const b = gsap.utils.toArray('.creed__set--b .creed__l')
        gsap.set(b, { autoAlpha: 0, y: 30 })
        tl.fromTo('.creed__dash i', { scaleX: 0 }, { scaleX: 1, stagger: 0.02, duration: 0.15, ease: 'power2.out' }, 0)
        // the first sentence settles in, then gently gives way to the second
        tl.fromTo(a, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.04)
        tl.to(a, { autoAlpha: 0, y: -20, duration: 0.14, ease: 'power1.in' }, 0.5)
        tl.to(b, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.2, ease: 'power2.out' }, 0.62)
        tl.to({}, { duration: 0.18 }, 0.82) // hold on the second sentence
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="creed" id="creed" ref={root} aria-label="An award honours a moment. A legacy honours the journey.">
      <div className="creed__stage">
        <div className="creed__marble" aria-hidden="true" />
        <img className="creed__mark" src={asset('/brand/legacy-logo2.webp')} alt="" aria-hidden="true" />
        <p className="creed__dash" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ width: `${[18, 18, 30, 18, 64, 18, 24, 40][i]}px` }} />
          ))}
        </p>
        {CREED.map((set, si) => (
          <p className={`creed__set creed__set--${si ? 'b' : 'a'}`} key={si} aria-hidden="true">
            {set.map((w, i) => (
              <span className={`creed__mask creed__mask--${i}`} key={i}>
                <span className={`creed__l creed__l--${i}`}>{w}</span>
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  )
}

/* ── Story: the statement inside a dense wall of Legacy ’25 photos ──
   A CSS grid of mixed-size tiles fills the section; the text has its own reserved area in the middle
   (plain navy, nothing behind the words). Extra tiles that don't fit are simply clipped at the bottom. */
// the photo wall is framed photo by photo (data/focal.js), so it keeps to the original 86 photos;
// photos added to the archive later appear in the Memories gallery without reshuffling the wall
const WALL_SOURCE = memories.filter((m) => m.id <= 86)
const WALL_ALL = Array.from({ length: WALL_SOURCE.length }, (_, k) => WALL_SOURCE[(k * 7 + 3) % WALL_SOURCE.length]).slice(0, 60)
const wallShape = (p, i) => {
  if (i % 7 === 0) return 'big' // 2 × 2
  if (p.h > p.w && i % 3 === 0) return 'tall' // 1 × 2
  if (p.w > p.h && i % 4 === 1) return 'wide' // 2 × 1
  return ''
}
export function Story() {
  const root = useRef(null)
  // a phone shows about 20 tiles around the text; the rest would only load and move off-screen
  const [WALL] = useState(() => (isPhone() ? WALL_ALL.slice(0, 26) : WALL_ALL))
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { rootMargin: '0px 0px -15% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        // each image drifts gently inside its tile; the tiles themselves stay put, so the gaps stay neat
        gsap.fromTo(
          '.story__ph img',
          { yPercent: (i) => -2 - (i % 3) },
          { yPercent: (i) => 2 + (i % 3), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
        lightUpWords('.story__t')
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="story" id="story" ref={root}>
      <div className={`story__wall ${inView ? 'is-in' : ''}`}>
        <div className="story__copy">
          <Reveal as="p" className="kicker">
            What is Legacy?
          </Reveal>
          <ScrollWords className="story__t" lead="An award can honour a moment." em="A legacy honours everything it took to get there." />
          <Reveal as="p" className="story__p" delay={160}>
            Legacy ’26 is <b>AIESEC in SLIIT</b>’s award ceremony, a celebration of the people, growth and impact behind every
            achievement. A night to look back with gratitude, recognise the journeys that shaped us, and make room for everything
            still to come.
          </Reveal>
          <Reveal as="p" className="story__sign" delay={240}>
            For every story that deserves to be seen.
          </Reveal>
        </div>
        {WALL.map((p, i) => (
          <figure className={`story__ph ${wallShape(p, i) ? `story__ph--${wallShape(p, i)}` : ''}`} key={p.id} style={{ '--i': i % 16 }} aria-hidden="true">
            <img
              src={p.thumb}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ '--fx': `${focalOf(p.id)[0]}%`, '--fy': `${focalOf(p.id)[1]}%` }}
            />
          </figure>
        ))}
      </div>
    </section>
  )
}

/* ── Ways: pinned card carousel (like “Four ways to go global”) ── */
const WAYS = [
  { key: 'Attend', sub: 'The celebration', title: ['Register', 'to attend'], to: '/register', tone: 'navy', photo: pick(53)[0], visit: registerLabel('Reserve a seat', 'Opening soon') },
  { key: 'Apply', sub: 'The recognition', title: ['Apply for', 'an award'], awards: true, tone: 'gold', photo: pick(12)[0], visit: 'Open the form' },
  { key: 'Meet', sub: 'The hands behind it', title: ['Meet the', 'people'], to: '/people', tone: 'bronze', photo: pick(2)[0], visit: 'See the team' },
  { key: 'Relive', sub: 'The memories', title: ['Relive', 'Legacy ’25'], to: '/memories', tone: 'ink', photo: pick(57)[0], visit: 'Open the archive' },
]
export function Ways() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  useGSAP(
    () => {
      const cards = gsap.utils.toArray('.way')
      const place = (a) => {
        const w = cards[0].offsetWidth
        cards.forEach((c, i) => {
          const d = i - a
          const ad = Math.abs(d)
          gsap.set(c, {
            x: d * w * 0.94,
            y: ad * 34,
            rotate: d * 3,
            scale: 1 - Math.min(ad, 2) * 0.1,
            autoAlpha: ad > 1.7 ? 0 : 1 - Math.max(0, ad - 0.8) * 0.9,
            zIndex: 10 - Math.round(ad * 2),
          })
        })
      }
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        const state = { a: -1 }
        place(state.a)
        const touch = window.matchMedia('(hover: none)').matches
        // the deck finishes on the last card a little before the pinned stage lets go, then holds there
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: stickyEnd(root.current.querySelector('.ways__pin')),
              scrub: touch ? 0.2 : 0.6,
              invalidateOnRefresh: true,
            },
          })
          .to(state, {
            a: WAYS.length - 1,
            ease: 'none',
            duration: 0.86,
            onUpdate: () => {
              place(state.a)
              setActive(Math.max(0, Math.min(WAYS.length - 1, Math.round(state.a))))
            },
          })
          .to({}, { duration: 0.14 })
        gsap.fromTo('.ways__big', { autoAlpha: 1 }, { autoAlpha: 0.22, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '30% top', scrub: true } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="ways" id="ways" ref={root} aria-label="Four ways to be part of Legacy">
      <div className="ways__pin">
        <p className="ways__label">
          Be part of the night <span>(04)</span>
        </p>
        <h2 className="ways__big">
          <span>Four ways to</span>
          <em>be part of it</em>
        </h2>
        <div className="ways__deck">
          {WAYS.map((w, i) => {
            const inner = (
              <>
                <span className="way__ph">
                  <img src={w.photo.thumb} alt="" loading="lazy" />
                  <span className="way__visit">
                    {w.visit} <span aria-hidden="true">→</span>
                  </span>
                </span>
                <span className="way__key">{w.key}</span>
                <span className="way__sub">{w.sub}</span>
                <span className="way__title">
                  {w.title[0]}
                  <br />
                  {w.title[1]}
                </span>
                <span className="way__go" aria-hidden="true">
                  ↗
                </span>
              </>
            )
            return w.awards ? (
              <AwardsLink key={w.key} className={`way way--${w.tone}`}>
                {inner}
              </AwardsLink>
            ) : (
              <TLink key={w.key} to={w.to} className={`way way--${w.tone}`} aria-label={`${w.title.join(' ')}`} data-i={i}>
                {inner}
              </TLink>
            )
          })}
        </div>
        <p className="ways__count">
          {String(active + 1).padStart(2, '0')} / {String(WAYS.length).padStart(2, '0')}
        </p>
      </div>
    </section>
  )
}

/* ── Celebrate: giant tilted words on midnight marble (like “Why we exist”) ── */
const CELEBRATE = [
  { n: 1, word: 'Courage', title: 'The courage to begin', note: 'for every yes said before knowing how far it could go' },
  { n: 2, word: 'Dedication', title: 'The work no one saw', note: 'for the late nights, second chances and quiet sacrifices' },
  { n: 3, word: 'Belonging', title: 'The people who stayed', note: 'for strangers who became teammates, and teammates who became home' },
]
export function Celebrate() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        gsap.utils.toArray('.cel__giant').forEach((el, i) => {
          gsap.fromTo(el, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="cel" id="celebrate" ref={root} aria-label="What Legacy celebrates">
      <div className="cel__marble" aria-hidden="true" />
      <div className="cel__intro">
        <Reveal as="p" className="pill">
          <span aria-hidden="true">✦</span> What we celebrate
        </Reveal>
        <Reveal as="h2" className="cel__t" delay={100}>
          Every journey deserves to be <em>seen.</em>
        </Reveal>
      </div>
      {CELEBRATE.map((c) => (
        <div className="cel__row" key={c.n}>
          <span className="cel__giant" aria-hidden="true">
            {c.word}
          </span>
          <Reveal className="cel__copy">
            <span className="cel__n">{c.n}</span>
            <h3>{c.title}</h3>
            <p>{c.note}</p>
          </Reveal>
        </div>
      ))}
    </section>
  )
}

/* ── Relive: a still collage of Legacy ’25 photos around the title, drifting slowly ── */
const COLLAGE = pick(1, 14, 30, 42, 55, 68, 79, 21, 6, 13, 27, 36, 48, 57, 62, 71, 78, 85, 43, 50)
const COLLAGE_SPOTS = [
  { l: 6, t: 8, w: 15, s: 0.8 },
  { l: 78, t: 6, w: 13, s: 1.2 },
  { l: 84, t: 44, w: 11, s: 0.6 },
  { l: 72, t: 76, w: 16, s: 1 },
  { l: 5, t: 72, w: 13, s: 1.3 },
  { l: 2, t: 40, w: 10, s: 0.7 },
  { l: 30, t: 86, w: 10, s: 0.9 },
  { l: 52, t: 2, w: 9, s: 1.1 },
  // twelve more around the edges, clear of the title (desktop and tablet only)
  { l: 21, t: 3, w: 8, s: 1.3 },
  { l: 65, t: 2, w: 8, s: 0.9 },
  { l: 90, t: 22, w: 8, s: 1.4 },
  { l: 93, t: 62, w: 6, s: 0.8 },
  { l: 88, t: 84, w: 9, s: 1.2 },
  { l: 50, t: 92, w: 8, s: 1.5 },
  { l: 15, t: 88, w: 9, s: 1.1 },
  { l: 0, t: 14, w: 7, s: 1.6 },
  { l: 14, t: 30, w: 6, s: 0.9 },
  { l: 81, t: 25, w: 6, s: 1 },
  { l: 0, t: 84, w: 8, s: 1.3 },
  { l: 37, t: 95, w: 7, s: 0.7 },
]
export function Relive() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        gsap.utils.toArray('.rl__ph').forEach((el) => {
          const sp = parseFloat(el.dataset.speed)
          gsap.fromTo(el, { yPercent: 30 * sp }, { yPercent: -30 * sp, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="rl" id="relive" ref={root} aria-label="Relive Legacy ’25">
      {COLLAGE.map((p, i) => (
        <figure
          className={`rl__ph ${i >= 8 ? 'rl__ph--extra' : ''}`}
          key={p.id}
          data-speed={COLLAGE_SPOTS[i].s}
          style={{ left: `${COLLAGE_SPOTS[i].l}%`, top: `${COLLAGE_SPOTS[i].t}%`, '--w': COLLAGE_SPOTS[i].w, aspectRatio: p.w / p.h }}
          aria-hidden="true"
        >
          <img src={p.thumb} alt="" loading="lazy" />
        </figure>
      ))}
      <div className="rl__copy">
        <Reveal as="h2" className="rl__t">
          <span>Relive</span>
          <em>the night</em>
          <span>we still</span>
          <span>talk about</span>
        </Reveal>
        <Reveal delay={150}>
          <TLink to="/memories" className="btn btn--gold rl__cta">
            Open the Legacy ’25 archive <span aria-hidden="true">↗</span>
          </TLink>
        </Reveal>
      </div>
    </section>
  )
}

/* ── People preview ── */
export function PeoplePreview() {
  // the middle card sits on top, so the president (first in the list) goes in the middle
  const [lead, ...rest] = people.eb.members
  const eb = [rest[0], lead, rest[1]].filter(Boolean)
  const oc = people.oc.members.slice(0, 3)
  return (
    <section className="pp" id="people" aria-labelledby="pp-t">
      <div className="wrap">
        <div className="pp__top">
          <Reveal as="p" className="kicker">The people behind the night</Reveal>
          <Reveal as="h2" className="pp__t" id="pp-t" delay={80}>
            The stage is golden. <em>The people are the reason.</em>
          </Reveal>
        </div>
        <div className="pp__halves">
          {[
            ['eb', people.eb, eb, '01 / The vision'],
            ['oc', people.oc, oc, '02 / The heart'],
          ].map(([id, group, list, n], gi) => (
            <Reveal key={id} delay={gi * 120}>
              <TLink to={id === 'eb' ? '/people' : '/people#oc'} className="pp__half">
                <span className="pp__n">{n}</span>
                <span className="pp__fan">
                  {list.map((m, i) => (
                    <span className="pp__card" key={i} style={{ '--i': i }}>
                      <PortraitFrame person={m} index={i} />
                    </span>
                  ))}
                </span>
                <span className="pp__name">
                  The {group.title.split(' ')[0]} <em>{group.title.split(' ').slice(1).join(' ')}</em>
                </span>
                <span className="pp__kick">{group.kicker}</span>
                <span className="pp__go">
                  Meet them <span aria-hidden="true">↗</span>
                </span>
              </TLink>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Invitation: register + awards + event strip ── */
export function Invitation() {
  return (
    <section className="inv" id="join" aria-labelledby="inv-t">
      <div className="wrap">
        <Reveal as="p" className="kicker kicker--center">This is your invitation</Reveal>
        <Reveal as="h2" className="inv__t" id="inv-t" delay={80}>
          Whether your story deserves the spotlight, or you’re coming to <em>celebrate the people who changed yours</em>,
          there’s a place for you here.
        </Reveal>
        <div className="inv__cards">
          <Reveal className="inv__card inv__card--navy">
            <span className="inv__no">01 / The celebration</span>
            <span className="inv__icon" aria-hidden="true">✧</span>
            <h3>
              Show up. <em>Feel it.</em> Belong.
            </h3>
            <p>Be in the room when the stories are celebrated, the memories return and the next chapter begins.</p>
            <TLink to="/register" className="btn btn--gold">
              {registerLabel('Register to attend')} <span aria-hidden="true">↗</span>
            </TLink>
          </Reveal>
          <Reveal className="inv__card inv__card--gold" delay={120}>
            <span className="inv__no">02 / The recognition</span>
            <span className="inv__icon" aria-hidden="true">✦</span>
            <h3>
              Apply. <em>Be seen.</em> Be remembered.
            </h3>
            <p>Put your journey forward for this year’s awards. The application takes you to the official form.</p>
            <AwardsLink className="btn btn--navy">
              Apply for an award <span aria-hidden="true">↗</span>
            </AwardsLink>
          </Reveal>
        </div>
        <Reveal className="strip">
          <span className="strip__brand">Legacy ’26</span>
          <span className="strip__d" aria-hidden="true">✦</span>
          <div className="strip__when">
            <small>{site.event.date ? 'The night begins in' : 'Date & venue'}</small>
            <Countdown />
            {site.event.venue && <span className="strip__venue">{site.event.venue}</span>}
          </div>
          <span className="strip__d" aria-hidden="true">✦</span>
          <span className="strip__brand">AIESEC in SLIIT</span>
        </Reveal>
      </div>
    </section>
  )
}
