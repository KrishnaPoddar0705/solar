import { useEffect, useRef } from 'react'
import { SEQ } from '../sequence/engine'
import { frames } from '../sequence/loader'
import { frameForProgress, MANIFEST } from '../data/manifest'

// contain-fit transform of the current draw — Callouts map normalized frame
// coords through this to position leader lines over the machine
export const FIT = { dx: 0, dy: 0, dw: 0, dh: 0 }

// The machine renderer: a fixed high-DPI canvas scrubbed by SEQ.p.
// Draws only when the frame index, cache version or canvas size changes.
export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(devicePixelRatio, 2)
    let cssW = 0
    let cssH = 0
    let dirty = true
    let lastFrame = -1
    let lastVersion = -1

    const ro = new ResizeObserver(() => {
      cssW = host.clientWidth
      cssH = host.clientHeight
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
      dirty = true
    })
    ro.observe(host)

    const unsub = frames.subscribe(() => {
      dirty = true
    })

    const draw = (idx: number) => {
      const img = frames.nearest(idx)
      if (!img || !cssW || !cssH) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)
      ctx.imageSmoothingQuality = 'high'
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const scale = Math.min(cssW / iw, cssH / ih) // renderMode: contain
      const dw = iw * scale
      const dh = ih * scale
      // desktop: bias the machine right of the copy column; mobile: center
      const anchorX = cssW >= 1024 ? 0.66 : 0.5
      const dx = Math.min(Math.max(anchorX * cssW - dw / 2, 0), cssW - dw)
      const dy = (cssH - dh) / 2
      FIT.dx = dx
      FIT.dy = dy
      FIT.dw = dw
      FIT.dh = dh
      ctx.drawImage(img, dx, dy, dw, dh)
    }

    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const idx = frameForProgress(SEQ.p)
      const v = frames.version
      if (idx === lastFrame && v === lastVersion && !dirty) return
      lastFrame = idx
      lastVersion = v
      dirty = false
      draw(idx)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      unsub()
    }
  }, [])

  return (
    <div ref={hostRef} className="fixed inset-0 z-0 eng-grid" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* boot veil — the render brightens from black, no fake imagery */}
      <div className="stage-veil pointer-events-none absolute inset-0 bg-void" />
    </div>
  )
}

export const SEQUENCE_TITLE = MANIFEST.title
