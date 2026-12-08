import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { useHref, useLocation, useNavigate } from 'react-router-dom'
import { scrollToTop, scrollToEl, reducedMotion, ScrollTrigger } from '../lib/scroll.js'
import { asset } from '../lib/asset.js'

const TransitionCtx = createContext({ go: () => {} })
export const useTransitionNav = () => useContext(TransitionCtx)

export const ROUTE_LABELS = {
  '/': 'Legacy',
  '/people': 'The People',
  '/memories': 'Memories',
  '/awards': 'Awards',
  '/register': 'Register',
}

const COVER_MS = 900 // curtains close
const HOLD_MS = 480 // the crest with the page name settles
const REVEAL_MS = 1250 // crest fades, curtains part

/**
 * Page transition — two marble curtains with gold edges close from the sides, a crest
 * (Legacy mark, gold rules, the next page’s name) appears between them, then they part.
 */
export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [state, setState] = useState({ phase: 'idle', label: '' })
  const busy = useRef(false)

  const go = useCallback(
    (to) => {
      const [path, hash] = to.split('#')
      const target = path || location.pathname
      if (busy.current) return
      if (target === location.pathname) {
        if (hash) scrollToEl('#' + hash)
        else scrollToTop(false)
        return
      }
      if (reducedMotion()) {
        navigate(target)
        requestAnimationFrame(() => (hash ? scrollToEl('#' + hash) : scrollToTop()))
        return
      }
      busy.current = true
      setState({ phase: 'cover', label: ROUTE_LABELS[target] || 'Legacy' })
      setTimeout(() => {
        navigate(target)
        scrollToTop()
        setTimeout(() => {
          ScrollTrigger.refresh()
          if (hash) scrollToEl('#' + hash)
          setState((s) => ({ ...s, phase: 'reveal' }))
          setTimeout(() => {
            setState({ phase: 'idle', label: '' })
            busy.current = false
          }, REVEAL_MS)
        }, HOLD_MS)
      }, COVER_MS)
    },
    [location.pathname, navigate],
  )

  return (
    <TransitionCtx.Provider value={{ go, phase: state.phase }}>
      {children}
      <div className={`pt pt--${state.phase}`} aria-hidden="true">
        <div className="pt__panel pt__panel--l">
          <i className="pt__edge" />
        </div>
        <div className="pt__panel pt__panel--r">
          <i className="pt__edge" />
        </div>
        <div className="pt__crest">
          <img className="pt__mark" src={asset('/brand/legacy-logo2.webp')} alt="" />
          <span className="pt__rule">
            <i />
            <b />
            <i />
          </span>
          <span className="pt__kicker">Legacy ’26</span>
          <span className="pt__word">{state.label}</span>
          <span className="pt__rule pt__rule--b">
            <i />
            <b />
            <i />
          </span>
        </div>
      </div>
    </TransitionCtx.Provider>
  )
}

/** Internal link that plays the page transition. */
export function TLink({ to, children, className, onClick, ...rest }) {
  const { go } = useTransitionNav()
  const href = useHref(to) // includes the GitHub Pages sub-folder, so "open in new tab" works too
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        onClick && onClick(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        go(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
