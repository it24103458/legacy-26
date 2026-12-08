import Hero from '../sections/Hero.jsx'
import { Marquee, Creed, Story, Ways, Celebrate, Relive, PeoplePreview, Invitation } from '../sections/HomeSections.jsx'
import ChapterRail from '../components/ChapterRail.jsx'

export default function Home() {
  return (
    <>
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
    </>
  )
}
