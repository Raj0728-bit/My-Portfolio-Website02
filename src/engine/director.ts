import Lenis from 'lenis'
import gsap from 'gsap'

/**
 * The Director: one rAF loop that owns smooth scrolling and tells every
 * scene (and the video stage) where we are. Components subscribe and mutate
 * the DOM directly — no React re-renders while scrolling.
 */

export type SceneConf = {
  id: string
  from: number
  to: number
  x: number
  k: number
  label: string
}

export const SCENES: SceneConf[] = [
  { id: 'hero', from: 0, to: 59, x: 0.7, k: 1.0, label: 'Hello' },
  { id: 'about', from: 60, to: 118, x: 0.27, k: 1.0, label: 'About' },
  { id: 'work', from: 119, to: 178, x: 0.77, k: 0.86, label: 'Work' },
  { id: 'journey', from: 179, to: 214, x: 0.26, k: 1.0, label: 'Journey' },
  { id: 'skills', from: 214, to: 230, x: 0.5, k: 0.98, label: 'Toolkit' },
  { id: 'awards', from: 230, to: 239, x: 0.75, k: 1.0, label: 'Awards' },
  { id: 'contact', from: 239, to: 179, x: 0.5, k: 1.0, label: 'Contact' },
]

const SCENE_SETTLE: Record<string, number> = {
  hero: 0,
  about: 0.84,
  work: 0.08,
  journey: 0.85,
  skills: 0.35,
  awards: 0.55,
  contact: 0.8,
}

export type SceneState = {
  enter: number
  p: number
  exit: number
  vis: number
}

export type StageState = {
  frameA: number
  frameB: number
  t: number
  xA: number
  xB: number
  kA: number
  kB: number
  scene: number
  progress: number
  y: number
  vw: number
  vh: number
  mobile: boolean
}

type SceneCb = (s: SceneState) => void
type StageCb = (s: StageState) => void

const sceneSubs = new Map<string, Set<SceneCb>>()
const stageSubs = new Set<StageCb>()
const metrics: { top: number; h: number }[] = SCENES.map(() => ({ top: 0, h: 0 }))
const prevActive: boolean[] = SCENES.map(() => true)

export let lenis: Lenis | null = null

let dirty = true
let lastY = -1
let lastVw = -1
let lastVh = -1

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function nudgeDirector() {
  dirty = true
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeIO = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2

export function onScene(id: string, cb: SceneCb) {
  if (!sceneSubs.has(id)) sceneSubs.set(id, new Set())
  sceneSubs.get(id)!.add(cb)
  dirty = true
  return () => { sceneSubs.get(id)!.delete(cb) }
}
export function onStage(cb: StageCb) {
  stageSubs.add(cb)
  dirty = true
  return () => { stageSubs.delete(cb) }
}

function measure() {
  SCENES.forEach((s, i) => {
    const el = document.getElementById(s.id)
    if (!el) return
    const r = el.getBoundingClientRect()
    metrics[i].top = r.top + window.scrollY
    metrics[i].h = r.height
  })
  dirty = true
}

export const stage: StageState = {
  frameA: 0, frameB: 0, t: 0, xA: 0.7, xB: 0.7, kA: 1, kB: 1, scene: 0, progress: 0, y: 0,
  vw: 1, vh: 1, mobile: false,
}

function sceneFrame(i: number, p: number) {
  const s = SCENES[i]
  return s.from + (s.to - s.from) * clamp(p)
}

function tick() {
  const y = lenis ? lenis.animatedScroll : window.scrollY
  const vh = window.innerHeight
  const vw = window.innerWidth
  const scrolled = Math.abs(y - lastY) > 0.05 || vw !== lastVw || vh !== lastVh

  if (scrolled || dirty) {
    lastY = y
    lastVw = vw
    lastVh = vh
    const mobile = vw < 820

    SCENES.forEach((s, i) => {
      const subs = sceneSubs.get(s.id)
      if (!subs || !subs.size) return
      const { top, h } = metrics[i]
      const enter = clamp((y - (top - vh)) / vh)
      const p = clamp((y - top) / Math.max(1, h - vh))
      const exit = clamp((y - (top + h - vh)) / vh)
      const vis = clamp(Math.min(enter * 1.6, 1 - exit * 2.2))
      const isActive = enter > 0 && exit < 1
      if (!dirty && !isActive && !prevActive[i]) return
      prevActive[i] = isActive
      const st = { enter, p, exit, vis }
      subs.forEach((cb) => cb(st))
    })

    const lead = 0.78 * vh
    const span = 0.62 * vh
    let idx = 0
    for (let i = 0; i < SCENES.length; i++) if (y >= metrics[i].top - lead) idx = i
    const cur = metrics[idx]
    const pCur = clamp((y - cur.top) / Math.max(1, cur.h - vh))
    let t = 0
    let a = idx
    let b = idx
    if (idx > 0) {
      t = clamp((y - (cur.top - lead)) / span)
      if (t < 1) a = idx - 1
    }
    const pick = (i: number) => (mobile ? 0.5 : SCENES[i].x)
    const kk = (i: number) => SCENES[i].k * (mobile ? (SCENES[i].id === 'hero' ? 0.54 : 0.78) : 1)
    stage.frameA = a === b ? sceneFrame(b, pCur) : sceneFrame(a, 1)
    stage.frameB = sceneFrame(b, pCur)
    stage.t = a === b ? 0 : easeIO(t)
    stage.xA = pick(a)
    stage.xB = pick(b)
    stage.kA = kk(a)
    stage.kB = kk(b)
    stage.scene = idx
    const max = document.documentElement.scrollHeight - vh
    stage.progress = clamp(y / Math.max(1, max))
    stage.y = y
    stage.vw = vw
    stage.vh = vh
    stage.mobile = mobile
    dirty = false
  }

  stageSubs.forEach((cb) => cb(stage))
}

let started = false
export function startDirector() {
  if (started) return
  started = true
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  lenis = new Lenis({
    lerp: reducedMotion() ? 1 : 0.095,
    smoothWheel: !reducedMotion(),
    wheelMultiplier: 1.0,
    touchMultiplier: 1.3,
  })
  lenis.stop()
  gsap.ticker.add((time) => {
    lenis!.raf(time * 1000)
    tick()
  })
  gsap.ticker.lagSmoothing(0)
  measure()
  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  window.addEventListener('resize', measure)
  document.fonts?.ready.then(measure)
}

export function scrollToId(id: string, duration = 1.35) {
  const i = SCENES.findIndex((s) => s.id === id)
  if (i < 0 || !lenis) return
  const { top, h } = metrics[i]
  const vh = window.innerHeight
  const settle = SCENE_SETTLE[id] ?? 0.05
  const target = top + Math.max(0, h - vh) * settle
  if (reducedMotion()) {
    lenis.scrollTo(target, { immediate: true })
    return
  }
  lenis.scrollTo(target, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) })
}

export { clamp, easeIO }
