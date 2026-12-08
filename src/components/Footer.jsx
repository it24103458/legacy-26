import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { TLink } from './Transition.jsx'
import { AwardsLink } from './Nav.jsx'
import { site } from '../config/site.js'
import { gsap, scrollToTop } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

/** One numbered footer row: number · title · arrow that slides in on hover. */
function Row({ n, children, external }) {
  return (
    <>
      <span className="sf-row__n" aria-hidden="true">
        {String(n).padStart(2, '0')}
      </span>
      <span className="sf-row__t">{children}</span>
      <span className="sf-row__a" aria-hidden="true">
        {external ? '↗' : '→'}
      </span>
    </>
  )
}

/** “AIESEC in SLIIT”, with the small blue “in” of the brand. */
const Aiesec = () => (
  <span className="aiesec">
    AIESEC <span className="aiesec__in">in</span> SLIIT
  </span>
)

/**
 * Footer — follows the AIESEC in SLIIT site: a curved top edge that settles flat as it scrolls in,
 * a call to action, three numbered link columns, the giant “AIESEC in SLIIT” wordmark, the logos
 * and the credits, in the Legacy navy and gold. The AIESEC logos are used exactly as supplied.
 */
export default function Footer() {
  const { credits } = site
  const root = useRef(null)
  const curve = useRef(null)
  const [inView, setInView] = useState(false)

  // the wordmark rises in once the footer is on screen
  useEffect(() => {
    const el = root.current
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), {
      rootMargin: '0px 0px -12% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // the top edge starts as a dome and flattens as the footer comes up the screen
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const state = { c: -100 }
        const draw = () => curve.current?.setAttribute('d', `M0 100 Q 500 ${state.c} 1000 100 V 200 H 0 Z`)
        draw()
        gsap.to(state, {
          c: 100,
          ease: 'none',
          onUpdate: draw,
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 35%', scrub: 0.8 },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <footer className={`sf ${inView ? 'is-in' : ''}`} ref={root}>
      <svg className="sf__edge" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <path ref={curve} d="M0 100 Q 500 100 1000 100 V 200 H 0 Z" />
      </svg>
      <div className="sf__marble" aria-hidden="true" />

      <div className="sf__inner">
        <div className="sf-top">
          <div>
            <p className="sf-kicker">Ready when you are</p>
            <p className="sf-big">
              <b>Be there</b> <em>on the night</em>
            </p>
          </div>
          <TLink to="/register" className="btn btn--gold btn--lg">
            Register to attend <span aria-hidden="true">↗</span>
          </TLink>
        </div>

        <div className="sf-cols">
          <nav className="sf-col" aria-label="The night">
            <h2 className="sf-col__t">The night</h2>
            <ul>
              <li><TLink className="sf-row" to="/register"><Row n={1}>Register to attend</Row></TLink></li>
              <li><AwardsLink className="sf-row"><Row n={2} external={!!site.links.awardsForm}>Apply for an award</Row></AwardsLink></li>
              <li><TLink className="sf-row" to="/awards"><Row n={3}>About the awards</Row></TLink></li>
            </ul>
          </nav>
          <nav className="sf-col" aria-label="The story">
            <h2 className="sf-col__t">The story</h2>
            <ul>
              <li><TLink className="sf-row" to="/"><Row n={1}>What is Legacy</Row></TLink></li>
              <li><TLink className="sf-row" to="/people"><Row n={2}>Executive Board</Row></TLink></li>
              <li><TLink className="sf-row" to="/people#oc"><Row n={3}>Organizing Committee</Row></TLink></li>
              <li><TLink className="sf-row" to="/memories"><Row n={4}>Legacy ’25 memories</Row></TLink></li>
            </ul>
          </nav>
          <nav className="sf-col" aria-label="AIESEC in SLIIT">
            <h2 className="sf-col__t"><Aiesec /></h2>
            <ul>
              <li>
                <a className="sf-row" href={site.links.mainSite} target="_blank" rel="noopener noreferrer">
                  <Row n={1} external>Main website</Row>
                </a>
              </li>
              <li>
                <a className="sf-row" href={site.links.instagram} target="_blank" rel="noopener noreferrer">
                  <Row n={2} external>Instagram · @lc_sliit</Row>
                </a>
              </li>
              <li>
                <a className="sf-row" href="https://aiesec.org" target="_blank" rel="noopener noreferrer">
                  <Row n={3} external>AIESEC International</Row>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <p className="sf-word" aria-hidden="true">
          <span>AIESEC</span>
          <em>in</em>
          <span>SLIIT</span>
        </p>

        <div className="sf-logos">
          <TLink className="sf-logo sf-logo--legacy" to="/" aria-label="Legacy ’26 home">
            <img src={asset('/brand/legacy-logo.webp')} alt="" />
          </TLink>
          <span className="sf-logos__rule" aria-hidden="true" />
          <a className="sf-logo sf-logo--lc" href={site.links.mainSite} target="_blank" rel="noopener noreferrer" aria-label="AIESEC in SLIIT (opens in a new tab)">
            <img src={asset('/brand/aiesec-sliit-white.png')} alt="" width="1200" height="354" />
          </a>
          <span className="sf-logos__rule" aria-hidden="true" />
          <a className="sf-logo sf-logo--ai" href="https://aiesec.org" target="_blank" rel="noopener noreferrer" aria-label="AIESEC (opens in a new tab)">
            <img src={asset('/brand/aiesec-logo.png')} alt="" width="1265" height="259" />
          </a>
        </div>
        <p className="sf-logos__note">
          Part of <span className="aiesec">AIESEC</span>, the world’s largest youth-run organisation.
        </p>

        <div className="sf-bottom">
          <span>
            © 2026 Legacy · <Aiesec />
          </span>
          <a className="sf-link" href="#top" onClick={(e) => (e.preventDefault(), scrollToTop(false))}>
            Back to top ↑
          </a>
        </div>

        {(credits.line || credits.people.length > 0) && (
          <section className="cr" aria-label="Website credits">
            <p className="cr__line">{credits.line}</p>
            {credits.people.length > 0 && (
              <ul className="cr__people">
                {credits.people.map((p) => (
                  <li className="cr-p" key={p.name}>
                    <span className="cr-p__ph">{p.photo ? <img src={asset(p.photo)} alt="" /> : <i>{p.name[0]}</i>}</span>
                    <span className="cr-p__text">
                      <span className="cr-p__name">{p.name}</span>
                      <span className="cr-p__role">{p.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </footer>
  )
}
