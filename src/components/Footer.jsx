import { TLink } from './Transition.jsx'
import { AwardsLink } from './Nav.jsx'
import { site } from '../config/site.js'
import { scrollToTop } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

export default function Footer() {
  const { credits } = site
  return (
    <footer className="sf">
      <div className="sf__marble" aria-hidden="true" />
      <div className="sf__inner">
        <div className="sf__cols">
          <nav className="sf-col" aria-label="The night">
            <h2 className="sf-col__t">The night</h2>
            <TLink to="/register"><span>01</span>Register to attend</TLink>
            <AwardsLink><span>02</span>Apply for an award</AwardsLink>
            <TLink to="/awards"><span>03</span>About the awards</TLink>
          </nav>
          <nav className="sf-col" aria-label="The story">
            <h2 className="sf-col__t">The story</h2>
            <TLink to="/"><span>01</span>What is Legacy</TLink>
            <TLink to="/people"><span>02</span>Executive Board</TLink>
            <TLink to="/people#oc"><span>03</span>Organizing Committee</TLink>
            <TLink to="/memories"><span>04</span>Legacy ’25 memories</TLink>
          </nav>
          <nav className="sf-col" aria-label="AIESEC in SLIIT">
            <h2 className="sf-col__t">AIESEC in SLIIT</h2>
            <a href={site.links.mainSite} target="_blank" rel="noopener noreferrer"><span>01</span>Main website ↗</a>
            <a href={site.links.instagram} target="_blank" rel="noopener noreferrer"><span>02</span>Instagram · @lc_sliit ↗</a>
          </nav>
        </div>

        <p className="sf-word" aria-hidden="true">
          <span>Legacy</span> <em>’26</em>
        </p>

        <div className="sf__brand">
          <img src={asset('/brand/legacy-logo.webp')} alt="Legacy — AIESEC in SLIIT Award Ceremony 2026" />
          <p>Part of AIESEC, the world’s largest youth-run organisation.</p>
        </div>

        <div className="sf__fine">
          <span>© 2026 Legacy · AIESEC in SLIIT</span>
          <a href="#top" onClick={(e) => (e.preventDefault(), scrollToTop(false))}>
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
