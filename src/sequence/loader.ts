import { MANIFEST, START_FRAME, FRAME_COUNT, frameUrl, CHAPTERS } from '../data/manifest'
import { setState, getState } from './store'

// Frame loader. Priority: poster → initial batch spread evenly across the
// range → chapter representative frames → the rest in waves. Tracks loaded
// indices so the painter can always fall back to the nearest cached frame.
const imgs = new Map<number, HTMLImageElement>()
const loaded = new Set<number>()
let version = 0
const subscribers = new Set<() => void>()

export const frames = {
  get version() {
    return version
  },
  subscribe(cb: () => void) {
    subscribers.add(cb)
    return () => subscribers.delete(cb)
  },
  has: (idx: number) => loaded.has(idx),
  nearest(idx: number): HTMLImageElement | null {
    if (loaded.has(idx)) return imgs.get(idx) ?? null
    for (let d = 1; d < FRAME_COUNT; d++) {
      if (loaded.has(idx - d)) return imgs.get(idx - d) ?? null
      if (loaded.has(idx + d)) return imgs.get(idx + d) ?? null
    }
    return null
  },
}

function load(idx: number): Promise<void> {
  if (imgs.has(idx)) return Promise.resolve()
  const img = new Image()
  img.decoding = 'async'
  img.src = frameUrl(idx)
  imgs.set(idx, img)
  return img
    .decode()
    .catch(() => {}) // decode() may reject on some UAs; onload path still caches
    .then(() => {
      loaded.add(idx)
      version++
      setState({ cached: loaded.size })
      for (const s of subscribers) s()
    })
}

function spread(count: number): number[] {
  // `count` indices spaced evenly across the range, endpoints included
  const out: number[] = []
  for (let i = 0; i < count; i++)
    out.push(Math.round((i / (count - 1)) * (FRAME_COUNT - 1)) + START_FRAME)
  return [...new Set(out)]
}

export async function startLoading(): Promise<void> {
  const { initialFrameBatch, batchSize } = MANIFEST.loading
  await load(START_FRAME) // poster first — first paint is never blank
  await Promise.all(spread(initialFrameBatch).map(load))
  setState({ ready: true })
  await Promise.all(CHAPTERS.map((c) => load(c.representativeFrame)))
  // remaining frames in waves, ascending (scrub direction is forward-biased)
  const rest: number[] = []
  for (let i = START_FRAME; i < START_FRAME + FRAME_COUNT; i++) if (!imgs.has(i)) rest.push(i)
  for (let i = 0; i < rest.length; i += batchSize) {
    await Promise.all(rest.slice(i, i + batchSize).map(load))
    if (getState().cached >= FRAME_COUNT) break
  }
}
