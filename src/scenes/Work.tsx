import { useMemo, useRef } from 'react'
import { projects } from '../data'
import { useScene, range, eInOut, eOut } from '../engine/hooks'
import { Roll } from '../components/Chrome'

type VisualKind = 'gauge' | 'heatmap' | 'outfit' | 'payment'

/* A perspective floor that rushes forward while typing. */
export function WorkBack() {
  const root = useRef<HTMLDivElement>(null)
  const floor = useRef<HTMLDivElement>(null)
  useScene('work', ({ p, vis }) => {
    if (!root.current || !floor.current) return
    root.current.style.opacity = String(vis)
    root.current.style.visibility = vis <= 0 ? 'hidden' : 'visible'
    floor.current.style.transform = `rotateX(68deg) translate3d(0,${(p * 2400) % 90}px,0)`
  })
  return (
    <div className="work-back" ref={root}>
      <div className="floor-wrap"><div className="floor" ref={floor} /></div>
    </div>
  )
}

function Visual({ kind }: { kind: VisualKind }) {
  const cells = useMemo(() => Array.from({ length: 84 }, (_, i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1), [])
  if (kind === 'gauge')
    return (
      <div className="vis vis-gauge">
        <svg viewBox="0 0 200 120">
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-bg" />
          <path d="M20,110 A80,80 0 0,1 180,110" className="g-fg" />
        </svg>
        <div className="g-score"><b>82</b><span className="mono">RISK SCORE</span></div>
        <div className="g-rows">
          {['Data sharing w/ 3rd parties', 'Location tracking', 'Auto-renewal clause', 'Arbitration waiver'].map((r, i) => (
            <div key={r} className={'g-row' + (i % 2 === 0 ? ' hot' : '')}>
              <span className="dot" />{r}<span className="mono">{i % 2 === 0 ? 'HIGH' : 'MED'}</span>
            </div>
          ))}
        </div>
      </div>
    )
  if (kind === 'payment')
    return (
      <div className="vis vis-pay">
        <div className="pay-top mono">
          <span className="pay-live"><i />LIVE GATEWAY</span>
          <span>200 OK</span>
        </div>
        <div className="pay-amt">
          <b>$149.00</b>
          <span className="mono">SETTLEMENT · 142MS</span>
        </div>
        <div className="pay-rail"><i /></div>
        <div className="g-rows">
          {[
            { k: 'TXN_9841 · Instant UPI', v: 'SETTLED', hot: true },
            { k: 'TXN_9840 · HMAC Webhook', v: 'VERIFIED', hot: false },
            { k: 'ML Fraud Check · 0.02%', v: 'PASSED', hot: true },
          ].map((r) => (
            <div key={r.k} className={'g-row' + (r.hot ? ' hot' : '')}>
              <span className="dot" />{r.k}<span className="mono">{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    )
  if (kind === 'heatmap')
    return (
      <div className="vis vis-heat">
        <div className="heat-grid">
          {cells.map((v, i) => (
            <span key={i} style={{ ['--v' as string]: v, animationDelay: `${(i % 12) * 0.12 + Math.floor(i / 12) * 0.05}s` }} />
          ))}
        </div>
        <div className="heat-legend mono"><span>LOW</span><i /><span>CRITICAL</span></div>
      </div>
    )
  return (
    <div className="vis vis-outfit">
      <div className="chat mono">“Minimalist evening edit, crisp contrast, under $250.”</div>
      <div className="look">
        <span className="pc top" />
        <span className="pc bottom" />
        <span className="pc shoe" />
        <span className="pc bag" />
      </div>
      <div className="chat chat-ai mono">✦ 3 looks generated · persona: Bold Minimalist</div>
    </div>
  )
}

export default function Work() {
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const head = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const N = projects.length

  useScene('work', ({ enter, p, exit }) => {
    const spans = Math.max(1, N - 1)
    const raw = N > 1 ? range(p, 0.06, 0.94) * spans : 0
    const base = Math.floor(raw)
    const q = N > 1 ? Math.min(N - 1, base + eInOut(raw - base)) : 0
    cards.current.forEach((c, i) => {
      if (!c) return
      const d = q - i
      let z, y, rx, op
      if (d <= 0) {
        z = d * 300
        y = d * 3.2
        rx = d * -4
        op = Math.max(0, 1 + d * 0.38)
      } else {
        z = d * 900
        y = -d * 12
        rx = d * 28
        op = Math.max(0, 1 - d * 1.8)
      }
      const intro = eOut(range(enter, 0.4, 1))
      const ex = exit
      c.style.transform = `translate3d(${-ex * 40}vw,${y + (1 - intro) * 60}vh,${z}px) rotateX(${rx}deg) rotateY(${(1 - intro) * -25 + ex * -20}deg) scale(1)`
      c.style.opacity = String(op * Math.min(1, intro * 1.4))
      c.style.zIndex = String(100 - Math.round(Math.abs(d) * 10) + (d > 0 ? -50 : 0))
      const active = Math.abs(d) < 0.4
      c.style.pointerEvents = active ? 'auto' : 'none'
      ;(c as HTMLDivElement & { inert: boolean }).inert = !active
    })
    const idx = Math.round(q)
    if (count.current) count.current.textContent = String(idx + 1).padStart(2, '0')
    if (bar.current) bar.current.style.transform = `scaleX(${N > 1 ? q / (N - 1) : 1})`
    if (head.current) head.current.style.opacity = String(Math.min(1, enter * 1.6) * Math.max(0, 1 - exit * 2.4))
  })

  return (
    <section id="work" className="scene" style={{ height: '460vh' }}>
      <div className="sticky">
        <div className="work-head" ref={head}>
          <div className="label mono"><span className="red">(02)</span> — Selected work</div>
          <div className="work-count">
            <span ref={count}>01</span><span className="of">/ {String(N).padStart(2, '0')}</span>
          </div>
          <div className="work-bar"><div ref={bar} /></div>
        </div>

        <div className="deck">
          {projects.map((pr, i) => (
            <div className="card" key={pr.no} ref={(e) => { cards.current[i] = e }}>
              <div className="card-info">
                <div className="card-top mono">
                  <span className="red">{pr.no}</span>
                  <span>{pr.kind}</span>
                </div>
                <h3>{pr.name}</h3>
                <p>{pr.desc}</p>
                <div className="chips">
                  {pr.tech.map((t) => <span key={t}>{t}</span>)}
                </div>
                <a className="card-link" href={pr.link} target="_blank" rel="noopener noreferrer" data-cursor="Code">
                  <Roll>View on GitHub</Roll> <span>↗</span>
                </a>
              </div>
              <Visual kind={pr.visual} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
