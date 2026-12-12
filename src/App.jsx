import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import SoundButton from './components/SoundButton.jsx'
import { TransitionProvider } from './components/Transition.jsx'
import { startSmoothScroll, ScrollTrigger } from './lib/scroll.js'
import Home from './pages/Home.jsx'
import People from './pages/People.jsx'
import Memories from './pages/Memories.jsx'
import Awards from './pages/Awards.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'
import Admin from './pages/Admin.jsx'
import './styles/admin.css'

const TITLES = {
  '/': 'Legacy ’26 · AIESEC in SLIIT Award Ceremony',
  '/people': 'The People · Legacy ’26',
  '/memories': 'Memories · Legacy ’26',
  '/awards': 'Awards · Legacy ’26',
  '/register': 'Register · Legacy ’26',
  '/admin': 'Delegates dashboard · Legacy ’26',
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    startSmoothScroll()
  }, [])

  useEffect(() => {
    document.title = TITLES[location.pathname] || 'Legacy ’26'
    const t = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => clearTimeout(t)
  }, [location.pathname])

  // the private delegates dashboard stands alone — no header, footer, loader or soundtrack
  if (location.pathname.replace(/\/$/, '') === '/admin') {
    return (
      <main id="top">
        <Admin />
      </main>
    )
  }

  return (
    <TransitionProvider>
      <div className="grain" aria-hidden="true" />
      <Loader />
      <Nav />
      <main id="top" key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/people" element={<People />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <SoundButton />
    </TransitionProvider>
  )
}
