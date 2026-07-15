import { useEffect, useRef, useState } from 'react'
import { animate, stagger } from 'animejs'
import { useUI } from '../sequence/store'
import { CHAPTERS } from '../data/manifest'
import { componentByChapter } from '../data/components'
import { chapterIndex } from '../sequence/engine'

// Fixed narrative copy column (left, desktop / bottom sheet, mobile).
// On chapter change: out 350ms → swap → in 650ms with micro-label stagger.
export function ChapterOverlay() {
  const { chapterId, bootDone } = useUI()
  const [shown, setShown] = useState(chapterId)
  const boxRef = useRef<HTMLDivElement>(null)
  const busyRef = useRef(false)
  const pendingRef = useRef<string | null>(null)

  useEffect(() => {
    if (chapterId === shown) return
    if (busyRef.current) {
      pendingRef.current = chapterId
      return
    }
    busyRef.current = true
    const box = boxRef.current
    if (!box) return
    animate(box, {
      opacity: [1, 0],
      translateY: [0, -14],
      duration: 320,
      ease: 'inQuad',
      onComplete: () => {
        setShown(pendingRef.current ?? chapterId)
        pendingRef.current = null
      },
    })
  }, [chapterId, shown])

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    animate(box, { opacity: [0, 1], translateY: [18, 0], duration: 650, ease: 'outExpo' })
    animate(box.querySelectorAll('.ch-row'), {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 550,
      ease: 'outExpo',
      delay: stagger(45, { start: 120 }),
      onComplete: () => {
        busyRef.current = false
        // a chapter change arrived mid-transition — run it now
        if (pendingRef.current && pendingRef.current !== shown) {
          const next = pendingRef.current
          pendingRef.current = null
          setShown(next)
        }
      },
    })
  }, [shown])

  const chapter = CHAPTERS.find((c) => c.id === shown) ?? CHAPTERS[0]
  const record = componentByChapter(chapter.id)
  const idx = chapterIndex(chapter.id)

  if (!bootDone) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-5 pb-24 lg:inset-y-0 lg:left-24 lg:right-auto lg:flex lg:w-[400px] lg:items-center lg:p-0 lg:pb-0">
      {/* mobile scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-void via-void/70 to-transparent lg:hidden" />
      <div ref={boxRef} className="relative max-w-[420px]">
        <p className="ch-row micro text-amber">
          CH {String(idx + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')} —{' '}
          {record?.index ?? 'SEQ'}
        </p>
        <h2 className="ch-row display mt-3 text-[clamp(26px,3.2vw,44px)] text-ink">
          {chapter.title}
        </h2>
        <p className="ch-row micro mt-2 text-ink-faint">{chapter.component}</p>
        <p className="ch-row mt-4 max-w-[46ch] text-[14.5px] leading-relaxed text-ink-dim">
          {chapter.body}
        </p>
        <div className="ch-row framed mt-5 hidden bg-graphite/70 p-4 backdrop-blur-[2px] lg:block">
          <p className="micro-xs text-amber-dim">ENGINEERING FACT</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-dim">
            {chapter.engineeringFact}
          </p>
        </div>
      </div>
    </div>
  )
}
