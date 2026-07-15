import * as THREE from 'three'
import { PartBuilder } from './PartBuilder'
import type { PartId } from './poses'

// High-fidelity procedural 72-cell (144 half-cut) module, portrait.
// Detail density is the point: L-profile frame with corner keys and mounting
// hardware, diamond inter-cell pads, multi-busbar wires, nameplate, diode
// bumps, cable glands, MC4 locking tabs. Explosion ladders along the panel
// normal, mirroring the render sequence.
const W = 1.15
const H = 2.3

export interface PartEntry {
  group: THREE.Group
  baseZ: number
  explodeZ: number
  builder: PartBuilder
  labelLocal: [number, number, number]
}

export interface SolarModel {
  root: THREE.Group
  parts: Record<PartId, PartEntry>
}

function entry(
  builder: PartBuilder,
  baseZ: number,
  explodeZ: number,
  labelLocal: [number, number, number],
): PartEntry {
  builder.group.position.z = baseZ
  return { group: builder.group, baseZ, explodeZ, builder, labelLocal }
}

export function buildSolarModel(): SolarModel {
  const root = new THREE.Group()
  const parts = {} as Record<PartId, PartEntry>

  // ---- C-01 tempered glass — cool sheet + AR-coating sheen plane ----
  {
    const b = new PartBuilder('glass')
    b.add(new THREE.BoxGeometry(W, H, 0.024), 'glassy', [0, 0, 0], undefined, true, 0.26)
    // AR sheen: a whisper of a plane floating just in front
    b.add(new THREE.BoxGeometry(W * 0.96, H * 0.97, 0.002), 'bright', [0, 0, 0.02], undefined, false, 0.05)
    // chamfer hint strips along the long edges
    const chamfer = new THREE.BoxGeometry(0.012, H * 0.985, 0.026)
    b.add(chamfer, 'bright', [-(W / 2) + 0.008, 0, 0], undefined, false, 0.4)
    b.add(chamfer, 'bright', [W / 2 - 0.008, 0, 0], undefined, false, 0.4)
    parts.glass = entry(b, 0.1, 2.5, [0, H * 0.34, 0.03])
  }

  // ---- C-02 front encapsulant — film with corner tabs ----
  {
    const b = new PartBuilder('front-encapsulant')
    b.add(new THREE.BoxGeometry(W - 0.05, H - 0.05, 0.01), 'bright', [0, 0, 0], undefined, true, 0.12)
    const tab = new THREE.BoxGeometry(0.07, 0.07, 0.012)
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        b.add(tab, 'bright', [sx * (W / 2 - 0.09), sy * (H / 2 - 0.09), 0], undefined, false, 0.3)
    parts['front-encapsulant'] = entry(b, 0.06, 1.7, [-W * 0.3, H * 0.28, 0.02])
  }

  // ---- C-03 cell matrix — 6×12 half-cut cells + diamond pads ----
  {
    const b = new PartBuilder('solar-cells')
    b.add(new THREE.BoxGeometry(W - 0.07, H - 0.07, 0.012), 'inner', [0, 0, 0], undefined, true)
    const cols = 6
    const rows = 12
    const cw = (W - 0.12) / cols
    const ch = (H - 0.12) / rows
    const cellGeo = new THREE.BoxGeometry(cw * 0.94, ch * 0.9, 0.007)
    for (let cx = 0; cx < cols; cx++)
      for (let cy = 0; cy < rows; cy++)
        b.add(cellGeo, 'cell', [(cx - (cols - 1) / 2) * cw, (cy - (rows - 1) / 2) * ch, 0.011])
    // diamond pads at interior cell intersections — the mono-panel signature
    const pad = new THREE.BoxGeometry(0.024, 0.024, 0.004)
    for (let cx = 1; cx < cols; cx++)
      for (let cy = 1; cy < rows; cy++)
        b.add(pad, 'bright', [(cx - cols / 2) * cw, (cy - rows / 2) * ch, 0.016], [0, 0, Math.PI / 4])
    parts['solar-cells'] = entry(b, 0, 0.95, [0, -H * 0.3, 0.03])
  }

  // ---- C-04 interconnects — 9 MBB round wires + bus ribbons + solder tabs ----
  {
    const b = new PartBuilder('interconnects')
    const wire = new THREE.CylinderGeometry(0.0045, 0.0045, H - 0.18, 6)
    for (let i = 0; i < 9; i++) b.add(wire, 'copper', [-(W / 2 - 0.14) + i * ((W - 0.28) / 8), 0, 0])
    const bus = new THREE.BoxGeometry(W - 0.16, 0.022, 0.005)
    b.add(bus, 'copper', [0, -(H / 2) + 0.075, 0], undefined, false)
    b.add(bus, 'copper', [0, H / 2 - 0.075, 0], undefined, false)
    b.add(bus, 'copper', [0, 0, 0]) // center string ribbon
    // solder tabs where wires meet the buses
    const tab = new THREE.BoxGeometry(0.018, 0.01, 0.006)
    b.row(tab, 'accent', 9, [-(W / 2 - 0.14), H / 2 - 0.075, 0.004], [W / 2 - 0.14, H / 2 - 0.075, 0.004])
    b.row(tab, 'accent', 9, [-(W / 2 - 0.14), -(H / 2) + 0.075, 0.004], [W / 2 - 0.14, -(H / 2) + 0.075, 0.004])
    parts.interconnects = entry(b, 0.022, 1.3, [W * 0.3, H * 0.3, 0.02])
  }

  // ---- C-05 rear encapsulant ----
  {
    const b = new PartBuilder('rear-encapsulant')
    b.add(new THREE.BoxGeometry(W - 0.05, H - 0.05, 0.01), 'bright', [0, 0, 0], undefined, true, 0.1)
    parts['rear-encapsulant'] = entry(b, -0.05, -0.8, [-W * 0.28, -H * 0.25, -0.02])
  }

  // ---- C-06 backsheet + L-profile frame + hardware ----
  {
    const b = new PartBuilder('backsheet-frame')
    // backsheet with nameplate + barcode greebles
    b.add(new THREE.BoxGeometry(W - 0.02, H - 0.02, 0.016), 'body', [0, 0, 0], undefined, true)
    b.add(new THREE.BoxGeometry(0.3, 0.16, 0.006), 'bright', [W * 0.22, -H * 0.32, -0.012], undefined, false)
    b.add(new THREE.BoxGeometry(0.16, 0.05, 0.006), 'inner', [W * 0.22, -H * 0.35, -0.016])
    // L-profile rails: outer face bar + rear return lip (stepped profile)
    const railFaceV = new THREE.BoxGeometry(0.045, H + 0.07, 0.08)
    const railLipV = new THREE.BoxGeometry(0.09, H + 0.07, 0.022)
    const railFaceH = new THREE.BoxGeometry(W + 0.07, 0.045, 0.08)
    const railLipH = new THREE.BoxGeometry(0.045, 0.09, 0.022) // corner-key stubs
    for (const sx of [-1, 1]) {
      b.add(railFaceV, 'silver', [sx * (W / 2 + 0.013), 0, 0.018], undefined, true)
      b.add(railLipV, 'dark', [sx * (W / 2 - 0.01), 0, -0.032], undefined, false)
    }
    for (const sy of [-1, 1]) b.add(railFaceH, 'silver', [0, sy * (H / 2 + 0.013), 0.018], undefined, true)
    // corner keys
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        b.add(railLipH, 'dark', [sx * (W / 2 + 0.013), sy * (H / 2 + 0.013), 0.018], undefined, false)
    // mounting holes (dark inserts) + grounding lug + Z-bracket screws
    const hole = new THREE.BoxGeometry(0.05, 0.024, 0.01)
    for (const sx of [-1, 1])
      for (const y of [-H * 0.3, H * 0.3]) b.add(hole, 'inner', [sx * (W / 2 + 0.013), y, -0.03])
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 8), 'accent', [-(W / 2 + 0.013), -H * 0.42, -0.03], [Math.PI / 2, 0, 0])
    const screw = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8)
    for (const sx of [-1, 1])
      for (const y of [-H * 0.3, H * 0.3])
        b.add(screw, 'bright', [sx * (W / 2 + 0.06), y, -0.03], [0, 0, Math.PI / 2])
    parts['backsheet-frame'] = entry(b, -0.1, -1.8, [W * 0.52, H * 0.32, 0])
  }

  // ---- C-07 junction box — lid, diode bumps, glands, potting, cables ----
  {
    const b = new PartBuilder('junction-box')
    b.add(new THREE.BoxGeometry(0.3, 0.2, 0.07), 'dark', [0.12, 0.62, -0.02], undefined, true)
    b.add(new THREE.BoxGeometry(0.26, 0.16, 0.02), 'body', [0.12, 0.62, -0.065], undefined, true)
    const diode = new THREE.BoxGeometry(0.05, 0.028, 0.012)
    b.row(diode, 'inner', 3, [0.045, 0.62, -0.08], [0.195, 0.62, -0.08])
    // cable glands
    const gland = new THREE.CylinderGeometry(0.024, 0.028, 0.05, 8)
    b.add(gland, 'inner', [0.05, 0.5, -0.03], [Math.PI / 2, 0, 0])
    b.add(gland, 'inner', [0.19, 0.5, -0.03], [Math.PI / 2, 0, 0])
    // pigtails with drip loop
    const cable = (sx: number) => {
      const x0 = sx < 0 ? 0.05 : 0.19
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, 0.48, -0.03),
        new THREE.Vector3(x0 + sx * 0.1, 0.26, -0.09),
        new THREE.Vector3(x0 + sx * 0.22, 0.04, -0.1),
        new THREE.Vector3(x0 + sx * 0.26, -0.14, -0.08),
      ])
      return new THREE.TubeGeometry(curve, 20, 0.014, 7)
    }
    b.add(cable(-1), 'inner', [0, 0, 0])
    b.add(cable(1), 'inner', [0, 0, 0])
    parts['junction-box'] = entry(b, -0.13, -2.35, [0.12, 0.78, -0.06])
  }

  // ---- C-08 MC4 connectors — barrels, locking tabs, coupling nuts ----
  {
    const b = new PartBuilder('connectors')
    const place = (x: number, y: number, rz: number, female: boolean) => {
      const barrel = new THREE.CylinderGeometry(0.024, 0.024, 0.15, 10)
      const nut = new THREE.CylinderGeometry(0.03, 0.03, 0.045, 6)
      const tip = new THREE.CylinderGeometry(female ? 0.028 : 0.014, female ? 0.028 : 0.014, 0.05, 8)
      b.add(barrel, 'inner', [x, y, -0.09], [0.35, 0, rz], true)
      b.add(nut, 'dark', [x + 0.012 * rz, y + 0.045, -0.075], [0.35, 0, rz])
      b.add(tip, female ? 'dark' : 'copper', [x - 0.02 * rz, y - 0.085, -0.115], [0.35, 0, rz])
      // locking tabs
      const tabGeo = new THREE.BoxGeometry(0.012, 0.05, 0.008)
      b.add(tabGeo, 'bright', [x + 0.028, y - 0.01, -0.065], [0.35, 0, rz])
      b.add(tabGeo, 'bright', [x - 0.028, y - 0.01, -0.065], [0.35, 0, rz])
    }
    place(-0.16, -0.24, 0.18, false)
    place(0.42, -0.24, -0.18, true)
    parts.connectors = entry(b, -0.13, -2.55, [0.14, -0.42, -0.1])
  }

  for (const id of Object.keys(parts) as PartId[]) root.add(parts[id].group)
  return { root, parts }
}
