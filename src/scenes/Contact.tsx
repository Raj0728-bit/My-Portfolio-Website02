import { useEffect, useRef } from 'react'
import { profile } from '../data'
import { useScene, range, eOut } from '../engine/hooks'
import { Magnetic, Roll } from '../components/Chrome'
import { scrollToId, onStage, SCENES } from '../engine/director'

/* Backdrop floods the screen from centre; giant words sit behind the subject. */
export function ContactBack() {
  const flood = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let lastVisible = false
    let lastClip = ''
    return onStage((s) => {
      const el = flood.current
      if (!el) return
      const isContact = SCENES[s.scene].id === 'contact'
      if (!isContact) {
        if (lastVisible) {
          el.style.visibility = 'hidden'
          lastVisible = false
          lastClip = ''
        }
        return
      }
      if (!lastVisible) {
        el.style.visibility = 'visible'
        lastVisible = true
      }
      const nextClip = s.t <= 0.0001
        ? 'none'
        : (() => {
            const skew = 0.2 * s.vh
            const e = -skew + (s.vw + skew * 2) * s.t
            return `polygon(0 0, ${e + skew}px 0, ${e - skew}px 100%, 0 100%)`
          })()
      if (nextClip !== lastClip) {
        lastClip = nextClip
        el.style.clipPath = nextClip
      }
    })
  }, [])
  useScene('contact', ({ enter, p }) => {
    const w = words.current
    if (!w) return
    w.style.opacity = String(range(enter, 0.6, 1))
    w.style.transform = `translate3d(0,${(1 - eOut(range(enter, 0.5, 1))) * 20}vh,0) scale(${1 + p * 0.05})`
  })
  return (
    <div className="contact-back" ref={flood}>
      <div className="contact-words" ref={words} aria-hidden>
        <span>LET’S</span>
        <span>TALK</span>
      </div>
    </div>
  )
}

export default function Contact() {
  const top = useRef<HTMLDivElement>(null)
  const bottom = useRef<HTMLDivElement>(null)
  useScene('contact', ({ enter, p }) => {
    if (top.current) {
      top.current.style.opacity = String(range(enter, 0.6, 1))
      top.current.style.transform = `translate3d(0,${(1 - eOut(range(enter, 0.6, 1))) * 8}vh,0)`
    }
    const b = eOut(range(p, 0.25, 0.75))
    if (bottom.current) {
      bottom.current.style.opacity = String(b)
      bottom.current.style.transform = `translate3d(0,${(1 - b) * 10}vh,0)`
    }
  })

  const [emailUser, emailDom] = profile.email.split('@')

  return (
    <section id="contact" className="scene" style={{ height: '240vh' }}>
      <div className="sticky contact">
        <div className="contact-top" ref={top}>
          <div className="label mono">(06) — Contact</div>
        </div>
        <div className="contact-bottom" ref={bottom}>
          <div className="contact-row">
            <Magnetic strength={0.2}>
              <a className="mail" href={`mailto:${profile.email}`} data-cursor="Write">
                {emailUser}
                <br />
                <span>@{emailDom}</span>
              </a>
            </Magnetic>
            <div className="links">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" data-cursor="Open"><Roll>GitHub</Roll><i>↗</i></a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" data-cursor="Open"><Roll>LinkedIn</Roll><i>↗</i></a>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" data-cursor="PDF"><Roll>Résumé</Roll><i>↗</i></a>
            </div>
          </div>
          <footer className="foot mono">
            <span>© {profile.year} {profile.full}</span>
            <button onClick={() => scrollToId('hero')} data-cursor="Up">Back to top ↑</button>
          </footer>
        </div>
      </div>
    </section>
  )
}
