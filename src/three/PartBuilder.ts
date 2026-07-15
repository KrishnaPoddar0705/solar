import * as THREE from 'three'

// 4-band cel ramp — the family recipe (ORBITAL / AISTACK / deep-tech ring).
function makeCelRamp(): THREE.DataTexture {
  const data = new Uint8Array([34, 104, 176, 255])
  const grad = new THREE.DataTexture(data, 4, 1, THREE.RedFormat)
  grad.minFilter = grad.magFilter = THREE.NearestFilter
  grad.needsUpdate = true
  return grad
}

export const CEL_RAMP = makeCelRamp()

export type Tone = 'body' | 'dark' | 'bright' | 'inner' | 'accent' | 'gold' | 'glassy'

const TONE_COLORS: Record<Tone, number> = {
  body: 0x54554f,
  dark: 0x3b3c37,
  bright: 0x7a7b73,
  inner: 0x202120,
  accent: 0x8a6a34,
  gold: 0x9a7c38,
  glassy: 0x8fa8ac, // cool glass tint — the render's cyan rim language
}

const EDGE_MAT_TEMPLATE = { color: 0x0c0c0a, transparent: true, opacity: 0.85 }

export class PartBuilder {
  group = new THREE.Group()
  materials: THREE.MeshToonMaterial[] = []
  edgeMaterials: THREE.LineBasicMaterial[] = []
  partId: string

  constructor(partId: string) {
    this.partId = partId
    this.group.userData.partId = partId
  }

  mat(tone: Tone, opacity = 1): THREE.MeshToonMaterial {
    const m = new THREE.MeshToonMaterial({
      color: TONE_COLORS[tone],
      gradientMap: CEL_RAMP,
      transparent: true,
      opacity,
    })
    m.userData.baseOpacity = opacity
    this.materials.push(m)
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
}
