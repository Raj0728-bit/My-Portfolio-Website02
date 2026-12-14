export type Shot = { from: number; to: number; box: [number, number, number, number]; cx: number }
export type Manifest = { w: number; h: number; count: number; shots: Shot[] }

const BASE = import.meta.env.BASE_URL
const FALLBACK_SHOT: Shot = { from: 0, to: 0, box: [0, 0, 1600, 900], cx: 0.5 }

export const frames: (HTMLImageElement | null)[] = []
export let manifest: Manifest | null = null
export let loadedCount = 0

export function shotOf(i: number): Shot {
  const s = manifest?.shots
  if (!s || !s.length) return FALLBACK_SHOT
  for (const sh of s) if (i >= sh.from && i <= sh.to) return sh
  return s[s.length - 1]
}

export function getFrame(i: number): HTMLImageElement | null {
  if (!manifest) return null
  if (frames[i]) return frames[i]
  const sh = shotOf(i)
  for (let d = 1; d < 40; d++) {
    if (i - d >= sh.from && frames[i - d]) return frames[i - d]
    if (i + d <= sh.to && frames[i + d]) return frames[i + d]
  }
  return null
}

/** Progressive loader: coarse frames first, then fills the gaps. */
export async function loadFrames(onProgress: (p: number) => void): Promise<void> {
  try {
    const res = await fetch(`${BASE}frames/manifest.json`)
    if (!res.ok) throw new Error(`Failed to fetch manifest: ${res.status}`)
    manifest = (await res.json()) as Manifest
  } catch {
    onProgress(1)
    return
  }

  const n = manifest?.count ?? 0
  if (!n || !manifest?.shots.length) {
    onProgress(1)
    return
  }

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  const dir = window.innerWidth < 820 || conn?.saveData ? 'sm' : 'lg'
  const order: number[] = []
  const seen = new Set<number>()
  for (const stride of [8, 4, 2, 1]) {
    for (let i = 0; i < n; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i) }
    for (const s of manifest.shots) for (const b of [s.from, s.to]) if (!seen.has(b)) { seen.add(b); order.push(b) }
  }
  const essential = order.slice(0, Math.min(order.length, Math.ceil(n / 4) + 8))
  const essentialSet = new Set(essential)
  let done = 0
  const load = (i: number) =>
    new Promise<void>((resolve) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = `${BASE}frames/${dir}/f${String(i).padStart(3, '0')}.webp`
      const fin = () => {
        frames[i] = img
        loadedCount++
        if (essentialSet.has(i)) { done++; onProgress(done / essential.length) }
        resolve()
      }
      img.onload = () => {
        if (img.decode) {
          img.decode().then(fin, fin)
        } else {
          fin()
        }
      }
      img.onerror = () => {
        if (essentialSet.has(i)) { done++; onProgress(done / essential.length) }
        resolve()
      }
    })

  const pool = async (list: number[], conc: number) => {
    let k = 0
    await Promise.all(
      Array.from({ length: conc }, async () => {
        while (k < list.length) await load(list[k++])
      }),
    )
  }
  await pool(essential, 8)
  void pool(order.slice(essential.length), 4)
}
