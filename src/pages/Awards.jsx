import { site } from '../config/site.js'
import { pick } from '../lib/memories.js'
import { Reveal, SplitWords } from '../components/ui.jsx'
import { TLink } from '../components/Transition.jsx'
import { asset } from '../lib/asset.js'
import { registerLabel } from '../lib/registration.js'

const STEPS = [
  ['Reflect', 'Think about the work, the growth and the people that made your term what it was.'],
  ['Apply', 'Open the official application form and tell your story in your own words.'],
  ['Celebrate', 'Join us on the night, where every journey is honoured, not only the winners.'],
]

export default function Awards() {
  const formUrl = site.links.awardsForm
  const { deadline, categories } = site.awards
  const photos = pick(12, 31, 66)

  const ApplyButton = ({ className = '' }) =>
    formUrl ? (
      <a className={`btn btn--gold btn--lg ${className}`} href={formUrl} target="_blank" rel="noopener noreferrer">
        Apply for an award <span aria-hidden="true">↗</span>
      </a>
    ) : (
      <span className={`btn btn--gold btn--lg is-disabled ${className}`} aria-disabled="true">
        Applications opening soon <span aria-hidden="true">✦</span>
      </span>
    )

  return (
    <>
      <section className="aw-hero">
        <div className="aw-hero__marble" aria-hidden="true" />
        <div className="aw-hero__photos" aria-hidden="true">
          {photos.map((p, i) => (
            <figure key={p.id} style={{ '--i': i }}>
              <img src={p.thumb} alt="" decoding="async" />
            </figure>
          ))}
        </div>
        <div className="aw-hero__copy">
          <p className="pill rv-load">
            <span className="nav__dot" aria-hidden="true" /> Legacy ’26 Awards
          </p>
          <h1 className="aw-hero__t">
            <SplitWords text="Your story" />
            <br />
            <em>
              <SplitWords text="deserves the stage." />
            </em>
          </h1>
          <p className="aw-hero__lead rv-load">
            Shine a light on the contributions and journeys that deserve recognition. Applications are made through the official
            Legacy ’26 awards form.
          </p>
          <div className="aw-hero__cta rv-load">
            <ApplyButton />
            {deadline && (
              <p className="aw-hero__deadline">
                Applications close <b>{deadline}</b>
              </p>
            )}
            {!formUrl && <p className="aw-hero__deadline">The form will open here as soon as it’s announced.</p>}
          </div>
        </div>
      </section>

      <section className="aw-steps">
        <div className="wrap">
          <Reveal as="p" className="kicker">How it works</Reveal>
          <div className="aw-steps__grid">
            {STEPS.map(([t, d], i) => (
              <Reveal as="article" className="aw-step" key={t} delay={i * 110}>
                <span className="aw-step__n">0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="aw-cats">
          <div className="wrap">
            <Reveal as="p" className="kicker">The categories</Reveal>
            <div className="aw-cats__grid">
              {categories.map((c, i) => (
                <Reveal as="article" className="aw-cat" key={c.title} delay={(i % 3) * 90}>
                  <span className="aw-cat__n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.title}</h3>
                  {c.description && <p>{c.description}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="page-end page-end--navy">
        <img src={asset('/brand/legacy-logo2.webp')} alt="" loading="lazy" decoding="async" />
        <Reveal as="h2">
          An award can honour a moment. <em>A legacy honours the journey.</em>
        </Reveal>
        <div className="page-end__row">
          <ApplyButton />
          <TLink to="/register" className="btn btn--ghost">
            {registerLabel('Register to attend')} <span aria-hidden="true">↗</span>
          </TLink>
        </div>
      </section>
    </>
  )
}
