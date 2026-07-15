import raw from './solar-sequence.json'
import type { SequenceManifest, Chapter } from './types'

export const MANIFEST = raw as unknown as SequenceManifest

export const CHAPTERS: Chapter[] = MANIFEST.chapters
export const FRAME_COUNT = MANIFEST.frameCount
export const START_FRAME = MANIFEST.startFrame

// frames ship inside this app's public/ dir; the manifest pattern is rooted
// at the site base, so resolve it relative for subpath deploys
export function frameUrl(idx: number): string {
  const padded = String(idx).padStart(4, '0')
  return `${import.meta.env.BASE_URL}solar-sequence/frame_${padded}.webp`
}

export function frameForProgress(p: number): number {
  const clamped = Math.min(1, Math.max(0, p))
  return Math.round(clamped * (FRAME_COUNT - 1)) + START_FRAME
}

export function chapterForFrame(frame: number): Chapter {
  return (
    CHAPTERS.find((c) => frame >= c.startFrame && frame <= c.endFrame) ??
    CHAPTERS[CHAPTERS.length - 1]
  )
}

// timeline position (0-1) of a chapter's settled, readable pose
export function chapterProgress(c: Chapter): number {
  return (c.representativeFrame - START_FRAME) / (FRAME_COUNT - 1)
}
