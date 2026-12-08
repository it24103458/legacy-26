import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { useHref, useLocation, useNavigate } from 'react-router-dom'
import { scrollToTop, scrollToEl, reducedMotion, ScrollTrigger } from '../lib/scroll.js'

const TransitionCtx = createContext({ go: () => {} })
export const useTransitionNav = () => useContext(TransitionCtx)

export const ROUTE_LABELS = {
  '/': 'Legacy',
  '/people': 'The People',
  '/memories': 'Memories',
  '/awards': 'Awards',
  '/register': 'Register',
}

const COVER_MS = 820
const HOLD_MS = 260
const REVEAL_MS = 900

/** A thick gold stroke scribbles across the screen, the next page’s name appears, then it lifts away. */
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
        <svg className="pt__svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <path
            className="pt__stroke"
            pathLength="1"
            d="M-80,140 C180,40 380,260 620,120 S980,60 1080,180 C820,330 420,240 120,380 S-60,520 260,520 S820,420 1080,560 C760,700 380,610 60,740 S-40,900 300,900 S860,820 1080,960"
          />
        </svg>
        <div className="pt__fill" />
        <p className="pt__name">
          <span className="pt__kicker">Legacy ’26</span>
          <span className="pt__word">{state.label}</span>
        </p>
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
