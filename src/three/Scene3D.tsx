import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildSolarModel } from './solarModel'
import { POSES, chapterForPart, type PartId } from './poses'
import { COMPONENTS } from '../data/components'
import { CHAPTERS } from '../data/manifest'
import { jumpToChapter } from '../sequence/engine'

// Console 3D mode — the ORBITAL/AISTACK format: cel-shaded procedural machine,
// pose-object explode driven by the same master timeline, drag orbit, raycast
// hover with a projected part label, click → jump to the part's chapter.
export function Scene3D() {
  const hostRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const label = labelRef.current
    if (!host || !label) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50)
    camera.position.set(0, 0.35, 7.8)
    camera.lookAt(0, 0, 0)

    const key = new THREE.DirectionalLight(0xffc9a0, 1.7)
    key.position.set(-6, 9, 5)
    scene.add(key)
    scene.add(new THREE.AmbientLight(0x3a3a40, 1.3))
    const fill = new THREE.DirectionalLight(0x4a6568, 0.5)
    fill.position.set(6, -3, -4)
    scene.add(fill)

    const { root, parts } = buildSolarModel()
    const rig = new THREE.Group() // user orbit lives on the rig
    rig.add(root)
    // front of the module faces the camera; the ladder explodes toward the right
    root.rotation.set(0.08, 0.55, 0)
    scene.add(rig)

    // ---- drag orbit (a >4px drag must not count as a click) ----
    let dragging = false
    let dragDist = 0
    let px = 0
    let py = 0
    let lastInteract = 0
    const onDown = (e: PointerEvent) => {
      dragging = true
      dragDist = 0
      px = e.clientX
      py = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      updatePointer(e)
      if (!dragging) return
      const dx = e.clientX - px
      const dy = e.clientY - py
      dragDist += Math.abs(dx) + Math.abs(dy)
      rig.rotation.y += dx * 0.005
      rig.rotation.x = THREE.MathUtils.clamp(rig.rotation.x + dy * 0.003, -0.35, 0.35)
      px = e.clientX
      py = e.clientY
      lastInteract = performance.now()
    }
    const onUp = (e: PointerEvent) => {
      if (dragging && dragDist < 4) {
        const part = pick(e)
        if (part) {
          const ch = CHAPTERS.find((c) => c.id === chapterForPart(part))
          if (ch) jumpToChapter(ch)
        }
      }
      dragging = false
      lastInteract = performance.now()
    }
    host.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    // ---- raycast hover ----
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(2, 2)
    let hovered: PartId | null = null
    const worldPos = new THREE.Vector3()

    function updatePointer(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      )
    }

    function pick(e: PointerEvent): PartId | null {
      updatePointer(e)
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(root.children, true)[0]
      return (hit?.object.userData.partId as PartId) ?? null
    }

    const setHover = (id: PartId | null) => {
      if (id === hovered) return
      hovered = id
      if (id) {
        const rec = COMPONENTS.find((c) => c.id === id)
        label.textContent = rec ? `${rec.index} // ${rec.name}` : id.toUpperCase()
        label.style.display = 'block'
        host.style.cursor = 'pointer'
      } else {
        label.style.display = 'none'
        host.style.cursor = ''
      }
    }

    // ---- layout / lifecycle ----
    let cssW = 0
    let cssH = 0
    const ro = new ResizeObserver(() => {
      cssW = host.clientWidth
      cssH = host.clientHeight
      renderer.setSize(cssW, cssH)
      camera.aspect = cssW / cssH
      camera.updateProjectionMatrix()
      rig.position.x = cssW >= 1024 ? 1.2 : 0
      rig.scale.setScalar(cssW >= 1024 ? 1 : 0.72)
    })
    ro.observe(host)

    const clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      // idle auto-rotation resumes ~2.5s after the last interaction
      if (!dragging && performance.now() - lastInteract > 2500) rig.rotation.y += dt * 0.05

      for (const [id, part] of Object.entries(parts)) {
        const pose = POSES[id as PartId]
        part.group.position.z = part.baseZ + pose.t * part.explodeZ
        const fade = 1 - pose.dim * 0.6
        for (const m of part.builder.materials) m.opacity = (m.userData.baseOpacity as number) * fade
        for (const m of part.builder.edgeMaterials)
          m.opacity = (m.userData.baseOpacity as number) * fade
      }

      // raycast against current pointer (kept fresh by pointermove)
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(root.children, true)[0]
      setHover((hit?.object.userData.partId as PartId) ?? null)

      if (hovered) {
        parts[hovered].group.getWorldPosition(worldPos)
        worldPos.project(camera)
        label.style.left = `${((worldPos.x + 1) / 2) * cssW}px`
        label.style.top = `${((1 - worldPos.y) / 2) * cssH - 24}px`
      }

      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      host.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      renderer.dispose()
      host.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div ref={hostRef} className="fixed inset-0 z-0 eng-grid" aria-hidden="true">
      <div
        ref={labelRef}
        className="micro pointer-events-none absolute hidden -translate-x-1/2 whitespace-nowrap border border-amber-dim bg-void/85 px-2 py-1 text-amber"
        style={{ display: 'none' }}
      />
    </div>
  )
}
