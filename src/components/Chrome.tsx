import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { onStage, reducedMotion, SCENES, scrollToId } from '../engine/director'
import { profile } from '../data'

const titleName = profile.first[0].toUpperCase() + profile.first.slice(1).toLowerCase()

/* ───────────────────────── Preloader ───────────────────────── */
export function Preloader({ progress, done }: { progress: number; done: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const shown = useRef({ v: 0 })

  useEffect(() => {
    if (reducedMotion()) {
      shown.current.v = progress * 100
      if (num.current) num.current.textContent = String(Math.round(shown.current.v)).padStart(3, '0')
      return
    }
    gsap.to(shown.current, {
      v: progress * 100,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        if (num.current) num.current.textContent = String(Math.round(shown.current.v)).padStart(3, '0')
      },
    })
  }, [progress])

  useEffect(() => {
    if (!done || !root.current) return
    const r = root.current
    if (reducedMotion()) {
      r.style.display = 'none'
      window.dispatchEvent(new Event('intro'))
      return
    }
    const tl = gsap.timeline({ delay: 0.25 })
    gsap.to(shown.current, {
      v: 100, duration: 0.3,
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(shown.current.v)).padStart(3, '0') },
    })
    tl.to(r.querySelectorAll('.pl-line > *'), { yPercent: -110, duration: 0.65, ease: 'expo.in', stagger: 0.04 })
      .to(r.querySelector('.pl-top'), { yPercent: -100, duration: 0.95, ease: 'expo.inOut' }, '-=0.1')
      .to(r.querySelector('.pl-bot'), { yPercent: 100, duration: 0.95, ease: 'expo.inOut' }, '<')
      .add(() => window.dispatchEvent(new Event('intro')), '-=0.65')
      .set(r, { display: 'none' })
  }, [done])

  return (
    <div className="preloader" ref={root}>
      <div className="pl-top" />
      <div className="pl-bot" />
      <div className="pl-inner">
        <div className="pl-line mono"><span>Portfolio ©{profile.year} — {titleName}</span></div>
        <div className="pl-line pl-num"><span ref={num}>000</span></div>
        <div className="pl-line mono"><span>Loading 240 frames of motion</span></div>
      </div>
    </div>
  )
}

/* ───────────────────────── Cursor ───────────────────────── */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    document.documentElement.classList.add('has-cursor')
    const p = { x: innerWidth / 2, y: innerHeight / 2, active: false }
    const r = { x: p.x, y: p.y }

    const syncTarget = (target: Element | null) => {
      const mobileNarrow = window.innerWidth < 820
      const hide = !p.active || mobileNarrow
      dot.current!.style.opacity = hide ? '0' : '1'
      ring.current!.style.opacity = hide ? '0' : '1'
      const t = hide ? null : (target?.closest?.('[data-cursor]') as HTMLElement | null)
      ring.current!.classList.toggle('big', !!t)
      label.current!.textContent = t?.dataset.cursor || ''
    }

    const mv = (e: PointerEvent) => {
      p.x = e.clientX
      p.y = e.clientY
      p.active = true
      syncTarget(e.target as Element | null)
    }
    const lv = () => {
      p.active = false
      syncTarget(null)
    }
    const checkHover = () => {
      if (!p.active) return
      syncTarget(document.elementFromPoint(p.x, p.y))
    }

    const tick = () => {
      if (!p.active) return
      if (reducedMotion()) {
        r.x = p.x
        r.y = p.y
      } else if (Math.abs(p.x - r.x) > 0.1 || Math.abs(p.y - r.y) > 0.1) {
        r.x += (p.x - r.x) * 0.18
        r.y += (p.y - r.y) * 0.18
      } else {
        r.x = p.x
        r.y = p.y
      }
      dot.current!.style.transform = `translate3d(${p.x}px,${p.y}px,0)`
      ring.current!.style.transform = `translate3d(${r.x}px,${r.y}px,0)`
    }
    window.addEventListener('pointermove', mv, { passive: true })
    window.addEventListener('scroll', checkHover, { passive: true })
    document.documentElement.addEventListener('mouseleave', lv)
    gsap.ticker.add(tick)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('scroll', checkHover)
      document.documentElement.removeEventListener('mouseleave', lv)
      gsap.ticker.remove(tick)
    }
  }, [])

  return (
    <>
      <div className="c-dot" ref={dot} style={{ opacity: 0 }} />
      <div className="c-ring" ref={ring} style={{ opacity: 0 }}>
        <div className="c-ring-bg" aria-hidden />
        <span ref={label} />
      </div>
    </>
  )
}

/* ───────────────────────── Magnetic ───────────────────────── */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches || reducedMotion()) return
    const el = ref.current!
    const inner = el.firstElementChild as HTMLElement | null
    if (!inner) return
    const xTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'elastic.out(1,0.4)' })
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'elastic.out(1,0.4)' })
    const mv = (e: PointerEvent) => {
      const b = el.getBoundingClientRect()
      xTo((e.clientX - (b.left + b.width / 2)) * strength)
      yTo((e.clientY - (b.top + b.height / 2)) * strength)
    }
    const lv = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', mv)
    el.addEventListener('pointerleave', lv)
    return () => {
      el.removeEventListener('pointermove', mv)
      el.removeEventListener('pointerleave', lv)
    }
  }, [strength])
  return <div className="magnetic" ref={ref}>{children}</div>
}

/** Text that rolls to a duplicate of itself on hover */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span className="roll-in">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
    </span>
  )
}

/* ───────────────────────── HUD ───────────────────────── */
export function Hud() {
  const bar = useRef<HTMLDivElement>(null)
  const pct = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const lastPct = useRef(-1)
  const lastBar = useRef(-1)

  useEffect(() => {
    let lastScene = -1
    const off = onStage((s) => {
      const el = root.current
      if (el) {
        const redMode = SCENES[s.scene].id === 'contact' && (s.t === 0 || s.t > 0.6)
        if (el.classList.contains('on-red') !== redMode) {
          el.classList.toggle('on-red', redMode)
          document.documentElement.classList.toggle('on-red', redMode)
        }
      }
      if (bar.current && Math.abs(s.progress - lastBar.current) > 1e-4) {
        lastBar.current = s.progress
        bar.current.style.transform = `scaleY(${s.progress})`
      }
      const pInt = Math.round(s.progress * 100)
      if (pct.current && pInt !== lastPct.current) {
        lastPct.current = pInt
        pct.current.textContent = String(pInt).padStart(2, '0')
      }
      if (s.scene !== lastScene) {
        lastScene = s.scene
        setActive(s.scene)
      }
    })
    return () => {
      off()
      document.documentElement.classList.remove('on-red')
    }
  }, [])

  const onHire = () => {
    if (active === SCENES.length - 1) {
      window.location.href = `mailto:${profile.email}?subject=Hiring%20Inquiry`
      return
    }
    scrollToId('contact')
  }

  return (
    <div className="hud" ref={root}>
      <header className="hud-top">
        <button className="logo" onClick={() => scrollToId('hero')}>
          {titleName}<sup>®</sup>
        </button>
        <div className="hud-right">
          <nav className="hud-nav">
            {SCENES.slice(1).map((s, i) => (
              <button key={s.id} className={active === i + 1 ? 'on' : ''} onClick={() => scrollToId(s.id)}>
                <Roll>{s.label}</Roll>
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="hud-hire"
            onClick={onHire}
            aria-label={`Hire ${profile.full}`}
          >
            <span className="hire-dot" aria-hidden />
            <Roll>HIRE</Roll>
            <span className="hire-arr" aria-hidden>↗</span>
          </button>
        </div>
      </header>
      <div className="hud-br mono">
        <span ref={pct}>00</span>%
        <div className="hud-rail"><div ref={bar} /></div>
      </div>
    </div>
  )
}
