import { useEffect, useState } from 'react'
import { startDirector, lenis, reducedMotion } from './engine/director'
import { loadFrames } from './engine/frames'
import Stage from './components/Stage'
import { Preloader, Cursor, Hud } from './components/Chrome'
import Hero, { HeroBack } from './scenes/Hero'
import About, { AboutBack } from './scenes/About'
import Work, { WorkBack } from './scenes/Work'
import Journey, { JourneyBack } from './scenes/Journey'
import Skills, { SkillsBack, SkillsFront } from './scenes/Skills'
import Awards from './scenes/Awards'
import Contact, { ContactBack } from './scenes/Contact'

export default function App() {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    startDirector()
    let cancelled = false
    let timer: number | undefined
    const t0 = performance.now()
    const fontsReady = document.fonts?.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => window.setTimeout(r, 450))])
      : Promise.resolve()

    Promise.all([loadFrames(setProgress), fontsReady]).then(() => {
      if (cancelled) return
      const minHold = reducedMotion() ? 0 : 500
      const wait = Math.max(0, minHold - (performance.now() - t0))
      timer = window.setTimeout(() => {
        if (!cancelled) setReady(true)
      }, wait)
    })

    const onIntro = () => lenis?.start()
    window.addEventListener('intro', onIntro)
    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
      window.removeEventListener('intro', onIntro)
    }
  }, [])

  return (
    <>
      {/* z0 — paper + things that live BEHIND the centerpiece */}
      <div className="layer-back" aria-hidden>
        <AboutBack />
        <WorkBack />
        <JourneyBack />
        <ContactBack />
        <SkillsBack />
        <HeroBack />
      </div>

      {/* z1 — the scroll-scrubbed stage */}
      <Stage />

      {/* z2 — things that float IN FRONT of the centerpiece */}
      <div className="layer-front" aria-hidden>
        <SkillsFront />
      </div>

      {/* z3 — content */}
      <main>
        <Hero />
        <About />
        <Work />
        <Journey />
        <Skills />
        <Awards />
        <Contact />
      </main>

      <Hud />
      <Cursor />
      <Preloader progress={progress} done={ready} />
    </>
  )
}
