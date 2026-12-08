import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../lib/scroll.js'
import { pick } from '../lib/memories.js'
import { TLink } from '../components/Transition.jsx'
import { AwardsLink } from '../components/Nav.jsx'
import { Reveal, PortraitFrame, Countdown, ScrollWords } from '../components/ui.jsx'
import { people } from '../config/people.js'
import { site } from '../config/site.js'
import { asset } from '../lib/asset.js'

const motionOK = '(prefers-reduced-motion: no-preference)'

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
          scrollTrigger: { trigger: root.current, start: 'top 35%', end: 'bottom bottom', scrub: 0.9 },
        })
        const a = gsap.utils.toArray('.creed__set--a .creed__l')
        const b = gsap.utils.toArray('.creed__set--b .creed__l')
        gsap.set(b, { yPercent: 115 })
        tl.fromTo('.creed__dash i', { scaleX: 0 }, { scaleX: 1, stagger: 0.02, duration: 0.15, ease: 'power2.out' }, 0)
        // first sentence rises into place line by line…
        tl.fromTo(a, { yPercent: 115 }, { yPercent: 0, stagger: 0.06, duration: 0.22, ease: 'power3.out' }, 0.04)
        // …then rolls up and out, and the second rises in its place
        tl.to(a, { yPercent: -115, stagger: 0.04, duration: 0.16, ease: 'power2.in' }, 0.5)
        tl.to(b, { yPercent: 0, stagger: 0.06, duration: 0.22, ease: 'power3.out' }, 0.64)
        tl.to('.creed__dash i', { scaleX: 0, transformOrigin: 'right', stagger: 0.02, duration: 0.12, ease: 'power2.in' }, 0.52)
        tl.to('.creed__dash i', { scaleX: 1, transformOrigin: 'left', stagger: 0.02, duration: 0.12, ease: 'power2.out' }, 0.66)
        tl.fromTo('.creed__mark', { rotate: -6, scale: 1 }, { rotate: 10, scale: 1.1, duration: 1, ease: 'none' }, 0)
        tl.fromTo('.creed__marble', { scale: 1.14 }, { scale: 1, duration: 1, ease: 'none' }, 0)
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="creed" id="creed" ref={root} aria-label="An award honours a moment. A legacy honours the journey.">
      <div className="creed__stage" data-frame data-recede>
        <div className="creed__marble" aria-hidden="true" />
        <img className="creed__mark" src={asset('/brand/legacy-mark.webp')} alt="" aria-hidden="true" />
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

/* ── Story: serif statement with drifting photos (like the “ask” section) ── */
const STORY_PHOTOS = pick(3, 15, 27, 49, 59, 33, 76, 20)
export function Story() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        gsap.utils.toArray('.story__ph').forEach((el) => {
          const s = parseFloat(el.dataset.speed)
          gsap.fromTo(el, { yPercent: 40 * s }, { yPercent: -60 * s, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
          // each photo is unveiled from the bottom while its image settles from a slow zoom
          gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 50%', scrub: 0.8 } })
          gsap.fromTo(el.querySelector('img'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
        lightUpWords('.story__t')
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  const spots = [
    { l: 4, t: 4, w: 22, s: 1.2 },
    { l: 70, t: 2, w: 15, s: 0.7 },
    { l: 82, t: 30, w: 14, s: 1.5 },
    { l: 2, t: 52, w: 16, s: 0.8 },
    { l: 66, t: 70, w: 23, s: 1.1 },
    { l: 24, t: 80, w: 14, s: 1.6 },
    { l: 44, t: 92, w: 12, s: 0.6 },
    { l: 30, t: 0, w: 10, s: 1.9 },
  ]
  return (
    <section className="story" id="story" ref={root}>
      {STORY_PHOTOS.map((p, i) => (
        <figure
          className="story__ph"
          key={p.id}
          data-speed={spots[i].s}
          style={{ left: `${spots[i].l}%`, top: `${spots[i].t}%`, width: `${spots[i].w}vw`, aspectRatio: p.w / p.h }}
          aria-hidden="true"
        >
          <img src={p.thumb} alt="" loading="lazy" />
        </figure>
      ))}
      <div className="story__copy" data-recede>
        <Reveal as="p" className="kicker">
          What is Legacy?
        </Reveal>
        <ScrollWords className="story__t" lead="An award can honour a moment." em="A legacy honours everything it took to get there." />
        <Reveal as="p" className="story__p" delay={160}>
          Legacy ’26 is <b>AIESEC in SLIIT</b>’s award ceremony — a celebration of the people, growth and impact behind every
          achievement. A night to look back with gratitude, recognise the journeys that shaped us, and make room for everything
          still to come.
        </Reveal>
        <Reveal as="p" className="story__sign" delay={240}>
          For every story that deserves to be seen.
        </Reveal>
      </div>
    </section>
  )
}

/* ── Ways: pinned card carousel (like “Four ways to go global”) ── */
const WAYS = [
  { key: 'Attend', sub: 'The celebration', title: ['Register', 'to attend'], to: '/register', tone: 'navy', photo: pick(53)[0], visit: 'Reserve a seat' },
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
        const state = { a: -1.6 }
        place(state.a)
        gsap.to(state, {
          a: WAYS.length - 1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
          onUpdate: () => {
            place(state.a)
            setActive(Math.max(0, Math.min(WAYS.length - 1, Math.round(state.a))))
          },
        })
        gsap.fromTo('.ways__big', { scale: 1.06 }, { scale: 0.94, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true } })
        gsap.fromTo('.ways__big', { autoAlpha: 1, filter: 'blur(0px)' }, { autoAlpha: 0.16, filter: 'blur(5px)', ease: 'power1.inOut', scrollTrigger: { trigger: root.current, start: 'top top', end: '30% top', scrub: 0.6 } })
        gsap.fromTo('.ways__label, .ways__count', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: root.current, start: 'top 40%', end: 'top top', scrub: 0.6 } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="ways" id="ways" ref={root} aria-label="Four ways to be part of Legacy">
      <div className="ways__pin" data-frame data-recede>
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
          gsap.fromTo(
            el,
            { xPercent: i % 2 ? -42 : 4, backgroundPosition: '100% 0' },
            { xPercent: i % 2 ? 4 : -42, backgroundPosition: '0% 0', ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
          )
        })
        gsap.fromTo('.cel__marble', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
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

/* ── Relive: photos fly through the frame around a big serif title ── */
const FLY = pick(1, 8, 14, 21, 30, 36, 42, 47, 55, 61, 68, 73, 79, 83)
export function Relive() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => {
        const els = gsap.utils.toArray('.rl__ph')
        const seeds = els.map((_, i) => ({
          a: (i / els.length) * Math.PI * 2 + (i % 3) * 0.4,
          d: ((i * 5) % els.length) / els.length * 0.78,
          r: 0.75 + (i % 4) * 0.15,
        }))
        gsap.to(
          {},
          {
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
              onUpdate: (self) => {
                const p = self.progress
                const vw = window.innerWidth / 2
                const vh = window.innerHeight / 2
                els.forEach((el, i) => {
                  const s = seeds[i]
                  const t = gsap.utils.clamp(0, 1, (p * 1.3 - s.d) / 0.56)
                  const e = 1 - Math.pow(1 - t, 2) // ease-out: photos glide, then settle as they leave
                  const k = 0.35 + e * 1.05
                  const x = Math.cos(s.a) * vw * s.r * (0.3 + e * 0.95)
                  const y = Math.sin(s.a) * vh * s.r * (0.3 + e * 0.95)
                  const o = t <= 0 ? 0 : t < 0.22 ? t / 0.22 : t > 0.8 ? (1 - t) / 0.2 : 1
                  el.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) scale(${k})`
                  el.style.opacity = o
                })
              },
            },
          },
        )
        gsap.fromTo('.rl__line', { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'top top', scrub: 0.6 } })
        gsap.fromTo('.rl__cta', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: root.current, start: 'top 20%', end: 'top top', scrub: 0.6 } })
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="rl" id="relive" ref={root} aria-label="Relive Legacy ’25">
      <div className="rl__pin" data-frame data-recede>
        <div className="rl__fly" aria-hidden="true">
          {FLY.map((p) => (
            <figure className="rl__ph" key={p.id} style={{ aspectRatio: p.w / p.h }}>
              <img src={p.thumb} alt="" loading="lazy" />
            </figure>
          ))}
        </div>
        <h2 className="rl__t">
          <span className="rl__mask"><span className="rl__line">Relive</span></span>
          <span className="rl__mask"><em className="rl__line">the night</em></span>
          <span className="rl__mask"><span className="rl__line">we still</span></span>
          <span className="rl__mask"><span className="rl__line">talk about</span></span>
        </h2>
        <TLink to="/memories" className="btn btn--gold rl__cta">
          Open the Legacy ’25 archive <span aria-hidden="true">↗</span>
        </TLink>
      </div>
    </section>
  )
}

/* ── People preview ── */
export function PeoplePreview() {
  const eb = people.eb.members.slice(0, 3)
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
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(motionOK, () => lightUpWords('.inv__t'))
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section className="inv" id="join" ref={root} aria-labelledby="inv-t">
      <div className="wrap">
        <Reveal as="p" className="kicker kicker--center">This is your invitation</Reveal>
        <ScrollWords
          className="inv__t"
          id="inv-t"
          lead="Whether your story deserves the spotlight, or you’re coming to celebrate the people who changed yours —"
          em="there’s a place for you here."
        />
        <div className="inv__cards">
          <Reveal className="inv__card inv__card--navy">
            <span className="inv__no">01 / The celebration</span>
            <span className="inv__icon" aria-hidden="true">✧</span>
            <h3>
              Show up. <em>Feel it.</em> Belong.
            </h3>
            <p>Be in the room when the stories are celebrated, the memories return and the next chapter begins.</p>
            <TLink to="/register" className="btn btn--gold">
              Register to attend <span aria-hidden="true">↗</span>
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
