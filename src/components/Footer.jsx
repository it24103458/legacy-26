import { useEffect, useRef, useState } from 'react'
import { TLink } from './Transition.jsx'
import { AwardsLink } from './Nav.jsx'
import { site } from '../config/site.js'
import { scrollToTop } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

/** “AIESEC in SLIIT”, with the small blue “in” of the brand. */
const Aiesec = () => (
  <span className="aiesec">
    AIESEC <span className="aiesec__in">in</span> SLIIT
  </span>
)

const Instagram = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.6" className="fill" />
  </svg>
)
const Globe = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5c-2.4-2.5-3.6-5.3-3.6-8.5s1.2-6 3.6-8.5z" />
  </svg>
)

/**
 * Footer — a centred closing invitation, a gold divider with the trophy, then three columns
 * (Legacy · Explore · Connect), the bottom line and the credits for the team behind the site.
 * Navy and gold, with a fine art-deco border along the top and silk fading in at the foot.
 */
export default function Footer() {
  const { credits } = site
  const root = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = root.current
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), {
      rootMargin: '0px 0px -10% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <footer className={`sf ${inView ? 'is-in' : ''}`} ref={root}>
      <div className="sf__deco" aria-hidden="true" />
      <div className="sf__silk" aria-hidden="true" />

      <div className="sf__inner">
        {/* the closing invitation */}
        <div className="sf-hero">
          <p className="sf-kicker">{site.tagline}</p>
          <p className="sf-big">
            Be there <em>on the night</em>
          </p>
          <p className="sf-lead">
            Legacy ’26 is the <Aiesec /> award ceremony — a night for the moments that made us and the people who
            shaped us. Take your seat with us.
          </p>
          <div className="sf-ctas">
            <TLink to="/register" className="btn btn--gold">
              Register now <span aria-hidden="true">↗</span>
            </TLink>
            <AwardsLink className="btn btn--ghost">Apply for an award</AwardsLink>
          </div>
        </div>

        <div className="sf-divider" aria-hidden="true">
          <i />
          <img src={asset('/brand/legacy-logo2.webp')} alt="" />
          <i />
        </div>

        <div className="sf-cols">
          <div className="sf-col sf-col--brand">
            <TLink to="/" className="sf-brand" aria-label="Legacy ’26 home">
              <img src={asset('/brand/legacy-logo2.webp')} alt="" width="900" height="888" />
              <span>
                Legacy <em>’26</em>
              </span>
            </TLink>
            <p>
              The stories that stay — presented by <Aiesec />.
            </p>
          </div>

          <nav className="sf-col" aria-label="Explore">
            <h2 className="sf-col__t">
              <span>Explore</span>
            </h2>
            <ul className="sf-links">
              <li><TLink to="/">Home</TLink></li>
              <li><TLink to="/awards">Awards</TLink></li>
              <li><TLink to="/people">The people</TLink></li>
              <li><TLink to="/memories">Memories</TLink></li>
              <li><TLink to="/register">Register</TLink></li>
              <li><AwardsLink>Apply</AwardsLink></li>
            </ul>
          </nav>

          <div className="sf-col">
            <h2 className="sf-col__t">
              <span>Connect</span>
            </h2>
            <div className="sf-social">
              <a href={site.links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram · @lc_sliit (opens in a new tab)">
                <Instagram />
              </a>
              <a href={site.links.mainSite} target="_blank" rel="noopener noreferrer" aria-label="AIESEC in SLIIT website (opens in a new tab)">
                <Globe />
              </a>
            </div>
            <div className="sf-by">
              <span className="sf-by__t">Presented by</span>
              <a className="sf-by__lc" href={site.links.mainSite} target="_blank" rel="noopener noreferrer" aria-label="AIESEC in SLIIT (opens in a new tab)">
                <img src={asset('/brand/aiesec-sliit-white.png')} alt="" width="1200" height="354" />
              </a>
              <span className="sf-by__rule" aria-hidden="true" />
              <a className="sf-by__ai" href="https://aiesec.org" target="_blank" rel="noopener noreferrer" aria-label="AIESEC (opens in a new tab)">
                <img src={asset('/brand/aiesec-logo.png')} alt="" width="1265" height="259" />
              </a>
            </div>
          </div>
        </div>

        <div className="sf-bottom">
          <span>
            © 2026 Legacy · <Aiesec />
          </span>
          <a className="sf-link" href="#top" onClick={(e) => (e.preventDefault(), scrollToTop(false))}>
            Back to top ↑
          </a>
        </div>

        {credits.people.length > 0 && (
          <section className="cr" aria-label="Website credits">
            <p className="cr__line">
              {credits.line} <Aiesec />
            </p>
            <ul className="cr__people">
              {credits.people.map((p) => (
                <li className="cr-p" key={p.role + p.name}>
                  <span className="cr-p__ph">
                    {p.photo ? (
                      <img src={asset(p.photo)} alt="" />
                    ) : (
                      <i>
                        {p.name
                          .split(' ')
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')}
                      </i>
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
        )}
      </div>
    </footer>
  )
}
