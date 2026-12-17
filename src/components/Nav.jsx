import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TLink } from './Transition.jsx'
import { site } from '../config/site.js'
import { lockScroll } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'
import { regSoon, registerLabel } from '../lib/registration.js'

export const NAV_ITEMS = [
  { to: '/', label: 'The Story', k: 'I', note: 'What Legacy celebrates' },
  { to: '/people', label: 'The People', k: 'II', note: 'Executive Board & OC' },
  { to: '/memories', label: 'Memories', k: 'III', note: 'Relive Legacy ’25' },
  { to: '/awards', label: 'Awards', k: 'IV', note: 'Apply to be recognised' },
  { to: '/register', label: 'Register', k: 'V', note: registerLabel('Reserve your place', 'Opening soon') },
]

/** Opens the Google Form when it’s configured, otherwise goes to the Awards page. */
export function AwardsLink({ className, children }) {
  if (site.links.awardsForm)
    return (
      <a className={className} href={site.links.awardsForm} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  return (
    <TLink className={className} to="/awards">
      {children}
    </TLink>
  )
}

const LEFT = NAV_ITEMS.slice(0, 4) // The Story · The People · Memories · Awards

/**
 * Header — a slim gala bar: links on the left, the Legacy crest in the centre, Apply + Register on the right.
 * On phones and tablets: Menu on the left, crest in the centre, Register on the right; the menu opens
 * a full-screen sheet. The bar always stays on screen.
 */
export default function Nav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    lockScroll(open)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className={`hd ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
        <div className="hd__bar">
          <nav className="hd__links" aria-label="Main">
            {LEFT.map((item) => (
              <TLink
                key={item.to}
                to={item.to}
                className={`hd__link ${pathname === item.to ? 'is-current' : ''}`}
                aria-current={pathname === item.to ? 'page' : undefined}
              >
                {item.label}
              </TLink>
            ))}
          </nav>

          <button
            type="button"
            className="hd__menu"
            aria-expanded={open}
            aria-controls="menu-sheet"
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`hd__lines ${open ? 'is-x' : ''}`} aria-hidden="true">
              <i />
              <i />
            </span>
            <span className="hd__menu-t">{open ? 'Close' : 'Menu'}</span>
          </button>

          <TLink className="hd__crest" to="/" aria-label="Legacy ’26 home">
            <img src={asset('/brand/legacy-logo2.webp')} alt="" width="36" height="36" />
            <span className="hd__word">
              Legacy <em>’26</em>
            </span>
          </TLink>

          <div className="hd__end">
            <AwardsLink className="hd__link hd__apply">
              <span className="nav__dot" aria-hidden="true" />
              Apply for awards
            </AwardsLink>
            <TLink to="/register" className={`hd__cta ${regSoon() ? 'hd__cta--soon' : ''}`}>
              {regSoon() ? (
                <span>
                  Opening <br className="hd__br" />
                  soon
                </span>
              ) : (
                <span>Register</span>
              )}
            </TLink>
          </div>
        </div>
        <span className="hd__rule" aria-hidden="true" />
      </header>

      <div className={`ms ${open ? 'is-open' : ''}`} id="menu-sheet" aria-hidden={!open} data-lenis-prevent>
        <div className="ms__bg" aria-hidden="true" />
        <nav className="ms__list" aria-label="Menu">
          {NAV_ITEMS.map((item, i) => (
            <TLink
              key={item.to}
              to={item.to}
              className={`ms__item ${pathname === item.to ? 'is-current' : ''}`}
              style={{ '--i': i }}
              tabIndex={open ? 0 : -1}
            >
              <span className="ms__k" aria-hidden="true">
                {item.k}
              </span>
              <span className="ms__mask">
                <span className="ms__t">{item.label}</span>
              </span>
              <span className="ms__n">{item.note}</span>
            </TLink>
          ))}
        </nav>
        <div className="ms__foot" style={{ '--i': NAV_ITEMS.length }}>
          <AwardsLink className="ms__apply">
            <span className="nav__dot" aria-hidden="true" /> Apply for an award
          </AwardsLink>
          <p>AIESEC in SLIIT · Award Ceremony 2026</p>
        </div>
      </div>
    </>
  )
}
