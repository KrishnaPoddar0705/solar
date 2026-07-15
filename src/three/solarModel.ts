import * as THREE from 'three'
import { PartBuilder } from './PartBuilder'
import type { PartId } from './poses'

// Procedural 72-cell (144 half-cut) module, portrait, laddered explosion
// along the panel normal — mirroring the render sequence's motion.
const W = 1.15
const H = 2.3

export interface PartEntry {
  group: THREE.Group
  baseZ: number
  explodeZ: number
  builder: PartBuilder
}

export interface SolarModel {
  root: THREE.Group
  parts: Record<PartId, PartEntry>
}

function entry(builder: PartBuilder, baseZ: number, explodeZ: number): PartEntry {
  builder.group.position.z = baseZ
  return { group: builder.group, baseZ, explodeZ, builder }
}

export function buildSolarModel(): SolarModel {
  const root = new THREE.Group()
  const parts = {} as Record<PartId, PartEntry>

  // C-01 tempered glass — bright translucent sheet
  {
    const b = new PartBuilder('glass')
    b.add(new THREE.BoxGeometry(W, H, 0.028), 'glassy', [0, 0, 0], undefined, true, 0.22)
    parts.glass = entry(b, 0.1, 2.4)
  }

  // C-02 front encapsulant — fainter, slightly smaller sheet
  {
    const b = new PartBuilder('front-encapsulant')
    b.add(new THREE.BoxGeometry(W - 0.06, H - 0.06, 0.014), 'bright', [0, 0, 0], undefined, true, 0.13)
    parts['front-encapsulant'] = entry(b, 0.06, 1.6)
  }

  // C-03 cell matrix — dark substrate + 6×12 half-cut cell grid
  {
    const b = new PartBuilder('solar-cells')
    b.add(new THREE.BoxGeometry(W - 0.08, H - 0.08, 0.016), 'inner', [0, 0, 0], undefined, true)
    const cols = 6
    const rows = 12
    const cw = (W - 0.14) / cols
    const ch = (H - 0.14) / rows
    const cellGeo = new THREE.BoxGeometry(cw * 0.92, ch * 0.88, 0.008)
    for (let cx = 0; cx < cols; cx++)
      for (let cy = 0; cy < rows; cy++)
        b.add(cellGeo, 'dark', [
          (cx - (cols - 1) / 2) * cw,
          (cy - (rows - 1) / 2) * ch,
          0.013,
        ])
    parts['solar-cells'] = entry(b, 0, 0.9)
  }

  // C-04 interconnect ribbons — vertical gold runs over the cell face
  {
    const b = new PartBuilder('interconnects')
    const ribbon = new THREE.BoxGeometry(0.011, H - 0.2, 0.005)
    for (const x of [-0.38, -0.19, 0, 0.19, 0.38]) b.add(ribbon, 'accent', [x, 0, 0])
    const bus = new THREE.BoxGeometry(W - 0.2, 0.02, 0.005)
    for (const y of [-(H / 2) + 0.09, H / 2 - 0.09]) b.add(bus, 'accent', [0, y, 0])
    parts.interconnects = entry(b, 0.024, 1.25)
  }

  // C-05 rear encapsulant
  {
    const b = new PartBuilder('rear-encapsulant')
    b.add(new THREE.BoxGeometry(W - 0.06, H - 0.06, 0.014), 'bright', [0, 0, 0], undefined, true, 0.15)
    parts['rear-encapsulant'] = entry(b, -0.05, -0.75)
  }

  // C-06 backsheet + aluminium frame
  {
    const b = new PartBuilder('backsheet-frame')
    b.add(new THREE.BoxGeometry(W - 0.03, H - 0.03, 0.02), 'body', [0, 0, 0], undefined, true)
    const railV = new THREE.BoxGeometry(0.05, H + 0.05, 0.07)
    const railH = new THREE.BoxGeometry(W + 0.05, 0.05, 0.07)
    b.add(railV, 'bright', [-(W / 2) - 0.01, 0, 0.03], undefined, true)
    b.add(railV, 'bright', [W / 2 + 0.01, 0, 0.03], undefined, true)
    b.add(railH, 'bright', [0, -(H / 2) - 0.01, 0.03], undefined, true)
    b.add(railH, 'bright', [0, H / 2 + 0.01, 0.03], undefined, true)
    parts['backsheet-frame'] = entry(b, -0.1, -1.7)
  }

  // C-07 junction box + pigtails
  {
    const b = new PartBuilder('junction-box')
    b.add(new THREE.BoxGeometry(0.3, 0.2, 0.09), 'dark', [0.12, 0.62, 0], undefined, true)
    const cable = (sx: number) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12 + sx * 0.07, 0.53, 0),
        new THREE.Vector3(0.12 + sx * 0.2, 0.28, -0.05),
        new THREE.Vector3(0.12 + sx * 0.28, -0.05, -0.06),
      ])
      return new THREE.TubeGeometry(curve, 14, 0.016, 6)
    }
    b.add(cable(-1), 'inner', [0, 0, 0])
    b.add(cable(1), 'inner', [0, 0, 0])
    parts['junction-box'] = entry(b, -0.14, -2.3)
  }

  // C-08 MC4 connectors at the pigtail ends
  {
    const b = new PartBuilder('connectors')
    const mc4 = new THREE.CylinderGeometry(0.028, 0.028, 0.16, 10)
    b.add(mc4, 'bright', [-0.16, -0.16, -0.06], [0.3, 0, 0.15], true)
    b.add(mc4, 'bright', [0.4, -0.16, -0.06], [0.3, 0, -0.15], true)
    parts.connectors = entry(b, -0.14, -2.45)
  }

  for (const id of Object.keys(parts) as PartId[]) root.add(parts[id].group)
  return { root, parts }
}
