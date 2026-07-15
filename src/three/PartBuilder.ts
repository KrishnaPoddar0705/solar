import * as THREE from 'three'

// 4-band cel ramp: deep shadow, body, lit, hot rim. Mids kept DARK — only
// near-facing surfaces catch the key. (If the model reads khaki/brown, darken
// the ramp, not the materials.)
function makeCelRamp(): THREE.DataTexture {
  const data = new Uint8Array([10, 38, 88, 255])
  const grad = new THREE.DataTexture(data, 4, 1, THREE.RedFormat)
  grad.minFilter = grad.magFilter = THREE.NearestFilter
  grad.needsUpdate = true
  return grad
}

export const CEL_RAMP = makeCelRamp()

export type Tone =
  | 'body'
  | 'dark'
  | 'bright'
  | 'inner'
  | 'accent'
  | 'silver'
  | 'copper'
  | 'glassy'
  | 'cell'

const TONE_COLORS: Record<Tone, number> = {
  body: 0x333330,
  dark: 0x242421,
  bright: 0x42403b,
  inner: 0x121210,
  accent: 0x4f3f26, // muted amber-brown — hot elements
  silver: 0x494b4e, // anodized aluminium
  copper: 0x4a3524, // tinned-copper conductors
  glassy: 0x3d4c50, // low-iron glass, cool cyan cast
  cell: 0x1b202b, // monocrystalline silicon, near-black blue
}

const EDGE_MAT_TEMPLATE = { color: 0x0c0c0a, transparent: true, opacity: 0.85 }

export class PartBuilder {
  group = new THREE.Group()
  materials: THREE.MeshToonMaterial[] = []
  edgeMaterials: THREE.LineBasicMaterial[] = []
  partId: string
  private cache = new Map<string, THREE.MeshToonMaterial>()

  constructor(partId: string) {
    this.partId = partId
    this.group.userData.partId = partId
  }

  mat(tone: Tone, opacity = 1): THREE.MeshToonMaterial {
    const k = `${tone}:${opacity}`
    let m = this.cache.get(k)
    if (!m) {
      m = new THREE.MeshToonMaterial({
        color: TONE_COLORS[tone],
        gradientMap: CEL_RAMP,
        transparent: true,
        opacity,
      })
      m.userData.baseOpacity = opacity
      this.cache.set(k, m)
      this.materials.push(m)
    }
    return m
  }

  add(
    geo: THREE.BufferGeometry,
    tone: Tone,
    pos: [number, number, number],
    rot?: [number, number, number],
    edges = false,
    opacity = 1,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geo, this.mat(tone, opacity))
    mesh.position.set(pos[0], pos[1], pos[2])
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
    mesh.userData.partId = this.partId
    this.group.add(mesh)
    if (edges) {
      const eg = new THREE.EdgesGeometry(geo, 24)
      const em = new THREE.LineBasicMaterial({ ...EDGE_MAT_TEMPLATE })
      em.userData.baseOpacity = EDGE_MAT_TEMPLATE.opacity
      this.edgeMaterials.push(em)
      const lines = new THREE.LineSegments(eg, em)
      lines.position.copy(mesh.position)
      lines.rotation.copy(mesh.rotation)
      lines.userData.partId = this.partId
      this.group.add(lines)
    }
    return mesh
  }

  // rows of tiny repeated boxes — the greeble that sells detail density
  row(
    geo: THREE.BufferGeometry,
    tone: Tone,
    count: number,
    from: [number, number, number],
    to: [number, number, number],
    rot?: [number, number, number],
  ) {
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0.5 : i / (count - 1)
      this.add(
        geo,
        tone,
        [
          from[0] + (to[0] - from[0]) * f,
          from[1] + (to[1] - from[1]) * f,
          from[2] + (to[2] - from[2]) * f,
        ],
        rot,
      )
    }
  }

  setHover(on: boolean) {
    for (const m of this.materials) m.emissive.setHex(on ? 0x33200a : 0x000000)
  }
}
