import { useSyncExternalStore } from 'react'
import { CHAPTERS } from '../data/manifest'

// Framework-free UI store. anime callbacks write here; React re-renders only
// on chapter/mode boundaries — never per frame.
export type RenderMode = 'photo' | '3d'

export interface UIState {
  bootDone: boolean
  docked: boolean
  chapterId: string
  frame: number
  cached: number
  ready: boolean // initial batch cached — scroll unlock gate
  render: RenderMode
}

const initialRender: RenderMode =
  new URLSearchParams(location.search).get('mode') === '3d' ? '3d' : 'photo'

let state: UIState = {
  bootDone: false,
  docked: false,
  chapterId: CHAPTERS[0].id,
  frame: 1,
  cached: 0,
  ready: false,
  render: initialRender,
}

const listeners = new Set<() => void>()

export function setState(patch: Partial<UIState>): void {
  let changed = false
  for (const k of Object.keys(patch) as (keyof UIState)[]) {
    if (state[k] !== patch[k]) {
      changed = true
      break
    }
  }
  if (!changed) return
  state = { ...state, ...patch }
  for (const l of listeners) l()
}

export function getState(): UIState {
  return state
}

export function useUI(): UIState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getState,
    getState,
  )
}
