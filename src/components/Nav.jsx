import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TLink } from './Transition.jsx'
import { site } from '../config/site.js'
import { lockScroll } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

export const NAV_ITEMS = [
  { to: '/', label: 'The Story', k: 'I', note: 'What Legacy celebrates' },
  { to: '/people', label: 'The People', k: 'II', note: 'Executive Board & OC' },
  { to: '/memories', label: 'Memories', k: 'III', note: 'Relive Legacy ’25' },
  { to: '/awards', label: 'Awards', k: 'IV', note: 'Apply to be recognised' },
  { to: '/register', label: 'Register', k: 'V', note: 'Reserve your place' },
]

export const Squiggle = () => (
  <svg className="nav__squiggle" viewBox="0 0 60 12" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M2,7 C8,2 14,11 20,6 S32,2 38,7 S52,10 58,5" />
  </svg>
)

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

export default function Nav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)

  // The bar always stays on screen (Register + Menu must stay reachable while scrolling).
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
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
      <nav className={`nav ${solid ? 'is-solid' : ''}`} aria-label="Main">
        <TLink className="nav__box nav__home" to="/" aria-label="Legacy ’26 home">
          <img src={asset('/brand/legacy-mark.webp')} alt="" width="22" height="28" />
          <span className="nav__word">
            Legacy <em>’26</em>
          </span>
        </TLink>

        <div className="nav__box nav__links">
          {NAV_ITEMS.map((item) => (
            <TLink key={item.to} to={item.to} className={`nav__link ${pathname === item.to ? 'is-current' : ''}`}>
              {item.label}
              <Squiggle />
            </TLink>
          ))}
        </div>

        <div className="nav__end">
          <AwardsLink className="nav__box nav__cta nav__cta--awards">
            <span className="nav__dot" aria-hidden="true" />
            Apply for awards
            <Squiggle />
          </AwardsLink>
          <TLink to="/register" className="nav__box nav__cta nav__cta--register">
            Register <span aria-hidden="true">↗</span>
          </TLink>
          <button
            type="button"
            className="nav__box nav__menu-btn"
            aria-expanded={open}
            aria-controls="nav-sheet"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Close' : 'Menu'}
            <span className={`nav__burger ${open ? 'is-x' : ''}`} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </nav>

      <div className={`nav__sheet ${open ? 'is-open' : ''}`} id="nav-sheet" aria-hidden={!open}>
        <div className="nav__sheet-inner">
          <p className="nav__sheet-t">Legacy ’26</p>
          {NAV_ITEMS.map((item, i) => (
            <TLink key={item.to} to={item.to} className="nav__item" style={{ '--i': i }} tabIndex={open ? 0 : -1}>
              <span className="nav__item-k" aria-hidden="true">
                {item.k}
              </span>
              <span className="nav__item-t">{item.label}</span>
              <span className="nav__item-n">{item.note}</span>
              <span className="nav__item-a" aria-hidden="true">
                →
              </span>
            </TLink>
          ))}
          <AwardsLink className="nav__sheet-cta">
            <span className="nav__dot" aria-hidden="true" /> Apply for an award ↗
          </AwardsLink>
          <p className="nav__sheet-foot">AIESEC in SLIIT · Award Ceremony 2026</p>
        </div>
      </div>
      <button
        type="button"
        className={`nav__scrim ${open ? 'is-open' : ''}`}
        aria-label="Close menu"
        tabIndex={-1}
        onClick={() => setOpen(false)}
      />
    </>
  )
}
