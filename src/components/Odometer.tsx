import { Fragment, forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

export type OdoHandle = { set: (v: number) => void }

/**
 * Mechanical odometer. Digits physically roll with the value — drive it
 * from scroll progress and it spins like a real counter.
 */
const Odometer = forwardRef<OdoHandle, { digits: number; decimals?: number; className?: string; pad?: boolean }>(
  ({ digits, decimals = 0, className = '', pad = false }, ref) => {
    const cols = useRef<(HTMLSpanElement | null)[]>([])
    const wraps = useRef<(HTMLSpanElement | null)[]>([])
    const lastV = useRef(Number.NaN)
    const total = digits + decimals

    useEffect(() => {
      lastV.current = Number.NaN
      cols.current = cols.current.slice(0, total)
      wraps.current = wraps.current.slice(0, total)
    }, [digits, decimals, pad, total])

    const ss = (a: number, b: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
      return t * t * (3 - 2 * t)
    }
    useImperativeHandle(ref, () => ({
      set(v: number) {
        const safeV = Number.isFinite(v) ? Math.max(0, v) : 0
        if (Math.abs(safeV - lastV.current) < 1e-4) return
        lastV.current = safeV
        const scaled = safeV * Math.pow(10, decimals)
        for (let j = 0; j < total; j++) {
          const place = total - 1 - j
          const p = Math.pow(10, place)
          const base = scaled / p
          const d = Math.floor(base) % 10
          const t = (scaled % p) / p
          const off = place === 0 ? d + ss(0.55, 1, base - Math.floor(base)) : d + ss(0.92, 1, t)
          const el = cols.current[j]
          if (el) el.style.transform = `translate3d(0,${(-off * 100) / 11}%,0)`
          const w = wraps.current[j]
          if (w && !pad) {
            const lead = j < digits - 1 && scaled < Math.pow(10, place) - 0.5
            w.style.width = lead ? '0' : ''
            w.style.opacity = lead ? '0' : '1'
          }
        }
      },
    }))
    const nodes = Array.from({ length: total }, (_, j) => (
      <Fragment key={j}>
        {decimals > 0 && j === digits && <span className="odo-dot">.</span>}
        <span className="odo-w" ref={(e) => { wraps.current[j] = e }}>
          <span className="odo-col" ref={(e) => { cols.current[j] = e }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (
              <span key={i}>{n}</span>
            ))}
          </span>
        </span>
      </Fragment>
    ))
    return <span className={'odo ' + className}>{nodes}</span>
  },
)
export default Odometer
