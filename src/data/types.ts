export interface Chapter {
  id: string
  startFrame: number
  endFrame: number
  representativeFrame: number
  title: string
  component: string
  body: string
  engineeringFact: string
  whyItMatters: string
  progress: number
}

export interface ExplorerEntry {
  id: string
  label: string
  frame: number
  chapterId: string
}

export interface SequenceManifest {
  id: string
  title: string
  description: string
  frameCount: number
  startFrame: number
  endFrame: number
  frameRate: number
  framePattern: string
  posterFrame: string
  renderMode: 'contain' | 'cover'
  aspectRatio: string
  chapters: Chapter[]
  componentExplorer: ExplorerEntry[]
  loading: {
    initialFrameBatch: number
    batchSize: number
    preloadRepresentativeFrames: boolean
    nearestLoadedFrameFallback: boolean
  }
}

// engineering record shown in the intel panel per chapter, and in the
// component deep-dive section
export interface ComponentRecord {
  id: string // matches componentExplorer id
  chapterId: string
  index: string // C-01 …
  name: string
  material: string
  spec: { k: string; v: string }[]
  costShare: string // % of module bill of materials
  massShare: string // % of module mass (72-cell utility module ≈ 28 kg)
  suppliers: string[]
  failureModes: string
  chainNote: string // where this sits in the manufacturing chain
}

export interface ChainNode {
  id: string
  label: string
  tier: 'feedstock' | 'upstream' | 'midstream' | 'component' | 'module' | 'downstream' | 'market'
  x: number // 0-100 layout coords for the SVG map
  y: number
  fn: string
  market: string
  bottleneck: string
  operators: string[]
}

export interface ChainEdge {
  from: string
  to: string
}
