import { animate, createTimeline, onScroll, utils, engine, type Timeline } from 'animejs'
import type { ScrollObserver } from 'animejs'
import {
  CHAPTERS,
  frameForProgress,
  chapterForFrame,
  chapterProgress,
  START_FRAME,
  FRAME_COUNT,
} from '../data/manifest'
import type { Chapter } from '../data/types'
import { POSES, partForChapter } from '../three/poses'
import { setState, getState } from './store'

// One canonical progress value. anime tweens it; the canvas painter reads it.
// The renderer never knows anime exists.
export const SEQ = { p: 0 }

const TOTAL = 6000

engine.pauseOnDocumentHidden = false // hidden tabs must settle, not freeze

let tl: Timeline | null = null
let scroller: ScrollObserver | null = null
let trackEl: HTMLElement | null = null
const proxy = { t: 0 }

function derive(): void {
  const frame = frameForProgress(SEQ.p)
  const s = getState()
  if (frame !== s.frame) {
    const chapter = chapterForFrame(frame)
    setState({ frame, chapterId: chapter.id })
  }
}

// Build AFTER boot completes (composition bug #2 in the skill) — and the frame
// tween must be linear so chapter boundaries stay frame-locked; the premium
// feel comes from the scroll scrub damping, not easing here.
export function buildTimeline(track: HTMLElement): void {
  trackEl = track
  tl = createTimeline({
    autoplay: false,
    defaults: { ease: 'linear', composition: 'none' },
    onUpdate: derive,
  })
  tl.add(SEQ, { p: 1, duration: TOTAL }, 0)
  for (const c of CHAPTERS) tl.label(c.id, chapterProgress(c) * TOTAL)

  // pose tweens for the procedural-3D renderer — same timeline, so both
  // engines stay frame-locked to the one canonical progress value.
  const timeOf = (frame: number) => ((frame - START_FRAME) / (FRAME_COUNT - 1)) * TOTAL
  const last = CHAPTERS[CHAPTERS.length - 1]
  for (let i = 0; i < CHAPTERS.length; i++) {
    const c = CHAPTERS[i]
    const part = partForChapter(c.id)
    if (!part) continue // chapter 01 (assembled) has no part
    const t0 = timeOf(c.startFrame)
    const dur = Math.max(250, timeOf(c.endFrame) - t0)
    tl.add(POSES[part], { t: 1, duration: dur * 0.9 }, t0)
    // soften the part once its chapter passes, then bring the whole ladder
    // back to full brightness for the finale
    const next = CHAPTERS[i + 1]
    if (next && next !== last) tl.add(POSES[part], { dim: 0.3, duration: 400 }, timeOf(next.startFrame))
    if (next && next !== last) tl.add(POSES[part], { dim: 0, duration: 500 }, timeOf(last.startFrame))
  }

  attachScroll()
}

function attachScroll(): void {
  if (!tl || !trackEl) return
  scroller = onScroll({
    target: trackEl,
    enter: 'top top',
    leave: 'bottom bottom',
    sync: 0.35, // damped scrub — the heavy cinematic feel
  })
  scroller.link(tl)
}

function scrollRange(): number {
  return trackEl ? trackEl.offsetHeight - window.innerHeight : 0
}

export function jumpToChapter(c: Chapter): void {
  if (!tl) return
  const p = chapterProgress(c)
  setState({ chapterId: c.id, frame: c.representativeFrame }) // optimistic — rail responds instantly
  if (getState().docked) {
    utils.remove(proxy)
    proxy.t = tl.currentTime
    animate(proxy, {
      t: p * TOTAL,
      duration: 1100,
      ease: 'inOutExpo',
      onUpdate: () => tl?.seek(proxy.t, true), // muted seek — the click owns the store write
    })
  } else {
    const scrollTarget = p * scrollRange()
    utils.remove(document.scrollingElement as Element)
    animate(document.scrollingElement as Element, {
      scrollTop: scrollTarget,
      duration: 1100,
      ease: 'inOutExpo',
    })
  }
}

export function setDocked(docked: boolean): void {
  if (!tl) return
  if (docked) {
    scroller?.revert()
    scroller = null
    window.scrollTo(0, 0) // park — in-flow sections below must not cover the console
    document.body.classList.add('locked')
    setState({ docked: true })
  } else {
    document.body.classList.remove('locked')
    const y = (tl.currentTime / TOTAL) * scrollRange()
    window.scrollTo(0, y) // restore BEFORE re-linking — no visual jump
    attachScroll()
    setState({ docked: false })
  }
}

export function chapterIndex(id: string): number {
  return CHAPTERS.findIndex((c) => c.id === id)
}

// dev instrumentation (headless verification reads this)
declare global {
  interface Window {
    __debug?: { SEQ: typeof SEQ; tl: () => Timeline | null }
  }
}
if (import.meta.env.DEV) {
  window.__debug = { SEQ, tl: () => tl }
}
