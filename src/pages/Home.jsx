import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../lib/scroll.js'
import Hero from '../sections/Hero.jsx'
import { Marquee, Creed, Story, Ways, Celebrate, Relive, PeoplePreview, Invitation } from '../sections/HomeSections.jsx'
import ChapterRail from '../components/ChapterRail.jsx'

/**
 * Section-to-section transitions shared by the whole Story page:
 *  • [data-frame]  — a pinned stage rises as a rounded, inset frame and opens out to full screen
 *  • [data-recede] — the part you are leaving sinks back slightly and dims as the next one arrives
 */
export default function Home() {
  const root = useRef(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-frame]').forEach((el) => {
          const section = el.closest('section')
          gsap.fromTo(
            el,
            { clipPath: 'inset(10% 7% 0% 7% round 30px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 0px)',
              ease: 'power1.in', // stays framed while it rises, then opens out as it reaches the top
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: 0.8 },
            },
          )
        })
        gsap.utils.toArray('[data-recede]').forEach((el) => {
          const section = el.closest('section')
          gsap.fromTo(
            el,
            { scale: 1, autoAlpha: 1 },
            {
              scale: 0.93,
              autoAlpha: 0.25,
              ease: 'power1.in',
              scrollTrigger: { trigger: section, start: 'bottom bottom', end: 'bottom top', scrub: 0.8 },
            },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <Hero />
      <Marquee />
      <Story />
      <Creed />
      <Ways />
      <Celebrate />
      <Relive />
      <PeoplePreview />
      <Invitation />
      <ChapterRail />
    </div>
  )
}
