import { COMPONENTS } from '../data/components'

// Pose objects — the seam between anime.js and three.js. The master timeline
// tweens these; the 3D render loop reads them. Part ids match the component
// records / explorer ids.
export type PartId =
  | 'glass'
  | 'front-encapsulant'
  | 'solar-cells'
  | 'interconnects'
  | 'rear-encapsulant'
  | 'backsheet-frame'
  | 'junction-box'
  | 'connectors'

export interface PartPose {
  t: number // 0 home → 1 exploded
  dim: number // 0 bright → 1 fully dimmed
}

export const PART_IDS: PartId[] = [
  'glass',
  'front-encapsulant',
  'solar-cells',
  'interconnects',
  'rear-encapsulant',
  'backsheet-frame',
  'junction-box',
  'connectors',
]

export const POSES: Record<PartId, PartPose> = Object.fromEntries(
  PART_IDS.map((id) => [id, { t: 0, dim: 0 }]),
) as Record<PartId, PartPose>

// chapter ↔ part mapping comes from the component records
export const partForChapter = (chapterId: string): PartId | undefined =>
  COMPONENTS.find((c) => c.chapterId === chapterId)?.id as PartId | undefined

export const chapterForPart = (partId: PartId): string =>
  COMPONENTS.find((c) => c.id === partId)?.chapterId ?? ''
