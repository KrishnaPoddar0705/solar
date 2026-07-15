import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildSolarModel } from './solarModel'
import { POSES, chapterForPart, partForChapter, type PartId } from './poses'
import { COMPONENTS } from '../data/components'
import { CHAPTERS } from '../data/manifest'
import { jumpToChapter } from '../sequence/engine'
import { getState } from '../sequence/store'

// Console 3D mode — dark, rim-lit, cel-shaded technical object. Pose-object
// explode driven by the master timeline, drag orbit, raycast hover with
// emissive lift, projected labels: amber for the active chapter's featured
// part, dim for the hovered part.
export function Scene3D() {
  const hostRef = useRef<HTMLDivElement>(null)
  const hoverLabelRef = useRef<HTMLDivElement>(null)
  const featureLabelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const hoverLabel = hoverLabelRef.current
    const featureLabel = featureLabelRef.current
    if (!host || !hoverLabel || !featureLabel) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    host.prepend(renderer.domElement) // labels must stack above the canvas
    renderer.domElement.style.position = 'absolute'
    renderer.domElement.style.inset = '0'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60)
    camera.position.set(0.7, 1.6, 9.6)
    camera.lookAt(0, -0.15, 0)

    // the recipe: peach key does ALL the work, ambient stays low
    const key = new THREE.DirectionalLight(0xffc9a0, 1.9)
    key.position.set(-4.5, 7, 8.5) // grazes the panel face from upper-left
    scene.add(key)
    scene.add(new THREE.AmbientLight(0x2c2b28, 0.55))
    const fill = new THREE.DirectionalLight(0x4a5568, 0.15)
    fill.position.set(5, -4, -6)
    scene.add(fill)
    // restrained cyan rim from behind — the render sequence's second light
    const rim = new THREE.DirectionalLight(0x35d0d6, 0.22)
    rim.position.set(4, 2, -6)
    scene.add(rim)

    const { root, parts } = buildSolarModel()
    const rig = new THREE.Group()
    rig.add(root)
    root.rotation.set(0.1, 0.55, -0.05) // lean like the reference
    scene.add(rig)

    // ---- drag orbit ----
    let dragging = false
    let dragDist = 0
    let px = 0
    let py = 0
    let lastInteract = 0
    let yawBase = 0 // user-set yaw; idle sway oscillates around it
    const onDown = (e: PointerEvent) => {
      dragging = true
      dragDist = 0
      px = e.clientX
      py = e.clientY
      host.style.cursor = 'grabbing'
    }
    const onMove = (e: PointerEvent) => {
      updatePointer(e)
      if (!dragging) return
      const dx = e.clientX - px
      const dy = e.clientY - py
      dragDist += Math.abs(dx) + Math.abs(dy)
      yawBase += dx * 0.006
      rig.rotation.x = THREE.MathUtils.clamp(rig.rotation.x + dy * 0.003, -0.3, 0.4)
      px = e.clientX
      py = e.clientY
      lastInteract = performance.now()
    }
    const onUp = (e: PointerEvent) => {
      const wasDrag = dragging && dragDist > 4 // a real drag must not count as a click
      if (dragging && !wasDrag) {
        const part = pick(e)
        if (part) {
          const ch = CHAPTERS.find((c) => c.id === chapterForPart(part))
          if (ch) jumpToChapter(ch)
        }
      }
      dragging = false
      host.style.cursor = ''
      lastInteract = performance.now()
    }
    host.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    // ---- raycast hover ----
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(2, 2)
    let hovered: PartId | null = null
    const v3 = new THREE.Vector3()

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
      if (hovered) parts[hovered]?.builder.setHover(false)
      hovered = id
      if (id) {
        parts[id]?.builder.setHover(true)
        const rec = COMPONENTS.find((c) => c.id === id)
        hoverLabel.textContent = rec ? `${rec.index} // ${rec.name}` : id.toUpperCase()
        hoverLabel.style.display = 'block'
        if (!dragging) host.style.cursor = 'pointer'
      } else {
        hoverLabel.style.display = 'none'
        if (!dragging) host.style.cursor = ''
      }
    }

    const projectTo = (el: HTMLElement, part: PartEntryLike) => {
      v3.set(...part.labelLocal)
      part.group.localToWorld(v3)
      v3.project(camera)
      if (v3.z >= 1) {
        el.style.display = 'none'
        return
      }
      el.style.left = `${((v3.x + 1) / 2) * cssW}px`
      el.style.top = `${((1 - v3.y) / 2) * cssH - 22}px`
    }
    type PartEntryLike = { group: THREE.Group; labelLocal: [number, number, number] }

    // ---- layout / lifecycle ----
    let cssW = 0
    let cssH = 0
    const ro = new ResizeObserver(() => {
      cssW = host.clientWidth
      cssH = host.clientHeight
      renderer.setSize(cssW, cssH, false)
      camera.aspect = cssW / cssH
      camera.updateProjectionMatrix()
      rig.position.x = cssW >= 1024 ? 1.15 : 0
      rig.scale.setScalar(cssW >= 1024 ? 1 : 0.72)
    })
    ro.observe(host)

    const clock = new THREE.Clock()
    let raf = 0
    let elapsed = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      elapsed += dt
      // idle motion is a gentle sway around the hero pose, not a spin —
      // the explosion ladder must keep reading left-to-right
      const sway =
        !dragging && performance.now() - lastInteract > 2500 ? Math.sin(elapsed * 0.35) * 0.07 : 0
      rig.rotation.y += (yawBase + sway - rig.rotation.y) * Math.min(1, dt * 3)

      for (const [id, part] of Object.entries(parts)) {
        const pose = POSES[id as PartId]
        part.group.position.z = part.baseZ + pose.t * part.explodeZ
        const fade = 1 - pose.dim * 0.86
        for (const m of part.builder.materials) m.opacity = (m.userData.baseOpacity as number) * fade
        for (const m of part.builder.edgeMaterials)
          m.opacity = (m.userData.baseOpacity as number) * fade * 0.55
      }

      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(root.children, true)[0]
      setHover((hit?.object.userData.partId as PartId) ?? null)
      if (hovered) projectTo(hoverLabel, parts[hovered])

      // active chapter's featured part gets a persistent amber label
      const featured = partForChapter(getState().chapterId)
      if (featured && featured !== hovered && POSES[featured].t > 0.4) {
        const rec = COMPONENTS.find((c) => c.id === featured)
        featureLabel.textContent = rec ? `${rec.index} // ${rec.name}` : ''
        featureLabel.style.display = 'block'
        projectTo(featureLabel, parts[featured])
      } else {
        featureLabel.style.display = 'none'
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
    <div ref={hostRef} className="eng-grid fixed inset-0 z-0" aria-hidden="true" style={{ cursor: 'grab' }}>
      <div
        ref={featureLabelRef}
        className="micro pointer-events-none absolute hidden -translate-x-1/2 whitespace-nowrap border border-amber-dim bg-void/85 px-2 py-1 text-amber"
        style={{ display: 'none' }}
      />
      <div
        ref={hoverLabelRef}
        className="micro pointer-events-none absolute hidden -translate-x-1/2 whitespace-nowrap border border-line bg-void/85 px-2 py-1 text-ink-dim"
        style={{ display: 'none' }}
      />
    </div>
  )
}
