import { useRef } from 'react'
import { achievements, certs } from '../data'
import { useScene, range, eOut } from '../engine/hooks'
import Odometer, { type OdoHandle } from '../components/Odometer'

export default function Awards() {
  const flips = useRef<(HTMLDivElement | null)[]>([])
  const odos = useRef<(OdoHandle | null)[]>([])
  const cyl = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const N = Math.max(1, certs.length)
  const radius = N <= 8 ? 360 : Math.round((N * 310) / (2 * Math.PI))

  useScene('awards', ({ enter, p, exit }) => {
    const fade = Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4)
    if (head.current) {
      head.current.style.opacity = String(fade)
      head.current.style.transform = `translate3d(0,${(1 - eOut(enter)) * 14}vh,0)`
    }
    const step = Math.min(0.08, 0.24 / Math.max(1, achievements.length - 1))
    achievements.forEach((a, i) => {
      const t = eOut(range(enter, 0.35 + i * step, 0.75 + i * step))
      const el = flips.current[i]
      if (el) {
        el.style.transform = `perspective(900px) rotateX(${(1 - t) * -100}deg)`
        el.style.opacity = String(t * Math.max(0, 1 - exit * 2.4))
      }
      odos.current[i]?.set(a.n * eOut(range(p, 0.0, 0.32 + i * 0.04)) * t)
    })
    const c = cyl.current
    if (c) {
      c.style.opacity = String(Math.min(1, enter * 1.4) * Math.max(0, 1 - exit * 2.4))
      c.style.transform = `translateZ(${-radius}px) rotateX(-14deg) rotateY(${-(range(p, 0, 1) * (360 - 360 / N)) - (1 - enter) * 60}deg)`
    }
  })

  return (
    <section id="awards" className="scene" style={{ height: '320vh' }}>
      <div className="sticky">
        <div className="awards-col">
          <div ref={head}>
            <div className="label mono"><span className="red">(05)</span> — Proof of work</div>
            <div className="flips">
              {achievements.map((a, i) => (
                <div className="flip" key={a.label} ref={(e) => { flips.current[i] = e }}>
                  <div className="flip-num">
                    <Odometer ref={(h) => { odos.current[i] = h }} digits={Math.max(1, String(Math.floor(Math.abs(a.n))).length)} />
                    <span className="red">{a.s}</span>
                  </div>
                  <div className="flip-label mono">{a.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="cyl-stage">
            <div className="cyl" ref={cyl}>
              {certs.map((c, i) => (
                <div className="cert" key={c.t} style={{ transform: `rotateY(${(360 / N) * i}deg) translateZ(${radius}px)` }}>
                  <div className="cert-face">
                    <span className="cert-no mono">{String(i + 1).padStart(2, '0')}</span>
                    <div className="cert-t">{c.t}</div>
                    <div className="cert-o mono">{c.o}</div>
                    <span className="cert-seal">✓</span>
                  </div>
                  <div className="cert-back" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
