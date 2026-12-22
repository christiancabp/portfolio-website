import { useLayoutEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Cursor from './components/Cursor'
import ScrollProgress from './components/ScrollProgress'
import SignalBands from './components/SignalBands'
import Hero from './sections/Hero'
import About from './sections/About'
import Experience from './sections/Experience'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Education from './sections/Education'
import Contact from './sections/Contact'
import { watchHash } from './lib/hashScroll'

export default function App() {
  // Deep links such as /#projects. The browser tries the fragment before React
  // has rendered the section it names, so the scroll is redone here: in a
  // layout effect, which runs once the sections are in the DOM and before the
  // first paint, so the page never shows its top first and then jumps.
  useLayoutEffect(() => watchHash(), [])

  return (
    <div className="min-h-screen overflow-x-clip bg-bg text-text">
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <SignalBands />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
      <div aria-hidden="true" className="grain" />
      <Cursor />
    </div>
  )
}
