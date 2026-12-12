import { useEffect, useRef, useState } from 'react'
import { TLink } from './Transition.jsx'
import { AwardsLink } from './Nav.jsx'
import { footer as f } from '../config/footer.js'
import { site } from '../config/site.js'
import { scrollToTop } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

/** “AIESEC in SLIIT”, with the small blue “in” of the brand. */
const Aiesec = () => (
  <span className="aiesec">
    AIESEC <span className="aiesec__in">in</span> SLIIT
  </span>
)

/** One numbered row: number · title · arrow that slides in on hover (from the AIESEC in SLIIT footer). */
function FLink({ l, i }) {
  const inner = (ext) => (
    <>
      <span className="sf-row__n" aria-hidden="true">
        {String(i + 1).padStart(2, '0')}
      </span>
      <span className="sf-row__t">{l.label}</span>
      <span className="sf-row__a" aria-hidden="true">
        {ext ? '↗' : '→'}
      </span>
    </>
  )
  if (l.awards) return <AwardsLink className="sf-row">{inner(!!site.links.awardsForm)}</AwardsLink>
  if (l.href)
    return (
      <a className="sf-row" href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${l.label} (opens in a new tab)`}>
        {inner(true)}
      </a>
    )
  return (
    <TLink className="sf-row" to={l.to}>
      {inner(false)}
    </TLink>
  )
}

function Credits({ data }) {
  if (!data || !data.people || !data.people.length) return null
  return (
    <section className="cr" aria-label="Website credits">
      <p className="cr__line">
        {data.line} <Aiesec />
      </p>
      <ul className="cr__people">
        {data.people.map((p) => (
          <li className="cr-p" key={p.name}>
            <span className="cr-p__ph">
              {p.image ? (
                <img src={asset(p.image)} alt="" loading="lazy" decoding="async" />
              ) : (
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <circle cx="24" cy="18" r="7" />
                  <path d="M11 39c1.4-7 6.4-11 13-11s11.6 4 13 11" />
                </svg>
              )}
            </span>
            <span className="cr-p__text">
              <span className="cr-p__name">{p.name}</span>
              <span className="cr-p__role">{p.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Footer — the AIESEC in SLIIT website footer (call to action, three numbered link columns, logos,
 * bottom bar and credits), in the Legacy navy and gold, with a fine art-deco border along the top.
 * All words, links, logos and credits live in src/config/footer.js.
 */
export default function Footer() {
  const root = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = root.current
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { threshold: 0.1 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <footer className={`sf ${inView ? 'is-in' : ''}`} ref={root}>
      <div className="sf__deco" aria-hidden="true" />
      <div className="sf__silk" aria-hidden="true" />

      <div className="sf__inner">
        <div className="sf-top">
          <div>
            <p className="sf-kicker">{f.kicker}</p>
            <p className="sf-big">
              <b>{f.big.bold}</b> <em>{f.big.light}</em>
            </p>
          </div>
          <TLink className="sf-btn" to={f.cta.to}>
            <span className="sf-btn__arrow" aria-hidden="true">
              →
            </span>
            <span className="sf-btn__label">{f.cta.label}</span>
          </TLink>
        </div>

        <div className="sf-cols">
          {f.columns.map((c) => (
            <nav className="sf-col" key={c.title} aria-label={c.title}>
              <h2 className="sf-col__t">{c.title === 'AIESEC in SLIIT' ? <Aiesec /> : c.title}</h2>
              <ul>
                {c.links.map((l, i) => (
                  <li key={l.label}>
                    <FLink l={l} i={i} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {f.showWord && (
          <p className="sf-word" aria-hidden="true">
            {f.word.split(' ').map((w, i) => (i === 1 ? <em key={i}>{w}</em> : <span key={i}>{w}</span>))}
          </p>
        )}

        <div className="sf-logos">
          <TLink className="sf-logo sf-logo--legacy" to={f.logos.legacy.to} aria-label={f.logos.legacy.label}>
            <img src={asset(f.logos.legacy.src)} alt="" width={f.logos.legacy.width} height={f.logos.legacy.height} loading="lazy" />
          </TLink>
          <span className="sf-logos__rule" aria-hidden="true" />
          <a className="sf-logo sf-logo--lc" href={f.logos.entity.href} target="_blank" rel="noopener noreferrer" aria-label={`${f.logos.entity.label} (opens in a new tab)`}>
            <img src={asset(f.logos.entity.src)} alt="" width={f.logos.entity.width} height={f.logos.entity.height} loading="lazy" />
          </a>
          <span className="sf-logos__rule" aria-hidden="true" />
          <a className="sf-logo sf-logo--ai" href={f.logos.aiesec.href} target="_blank" rel="noopener noreferrer" aria-label={`${f.logos.aiesec.label} (opens in a new tab)`}>
            <img src={asset(f.logos.aiesec.src)} alt="" width={f.logos.aiesec.width} height={f.logos.aiesec.height} loading="lazy" />
          </a>
        </div>
        <p className="sf-logos__note">{f.note}</p>

        <div className="sf-bottom">
          <span>
            © 2026 Legacy · <Aiesec />
          </span>
          <a className="sf-link" href="#top" onClick={(e) => (e.preventDefault(), scrollToTop(false))}>
            Back to top ↑
          </a>
        </div>

        <Credits data={f.credits} />
      </div>
    </footer>
  )
}
