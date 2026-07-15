import { useEffect, useRef, useState } from 'react'
import { animate, svg, stagger } from 'animejs'
import { useUI } from '../sequence/store'
import { CALLOUTS } from '../data/anchors'
import { FIT } from './Stage'

// Leader-line callouts over the photoreal render — the original dashboard's
// projected labels, adapted to image space. Anchor (u,v) → screen via the
// Stage's contain-fit; elbow line drawn on with svg.createDrawable.
interface Line {
  d: string
  labelX: number
  labelY: number
  anchor: 'start' | 'end'
  ax: number
  ay: number
  label: string
}

const RUN = 120 // horizontal label run, px
const RISE = 56 // diagonal rise, px

function buildLines(chapterId: string): Line[] {
  const defs = CALLOUTS[chapterId] ?? []
  if (!FIT.dw) return []
  return defs.map((c) => {
    const ax = FIT.dx + c.u * FIT.dw
    const ay = FIT.dy + c.v * FIT.dh
    const dir = c.side === 'left' ? -1 : 1
    const ex = ax + dir * RISE
    const ey = ay - RISE
    const lx = ex + dir * RUN
    return {
      d: `M ${ax} ${ay} L ${ex} ${ey} L ${lx} ${ey}`,
      labelX: c.side === 'left' ? lx : ex + 6,
      labelY: ey - 7,
      anchor: c.side === 'left' ? 'start' : 'start',
      ax,
      ay,
      label: c.label,
    }
  })
}

export function Callouts() {
  const { chapterId, bootDone, docked, render } = useUI()
  const [lines, setLines] = useState<Line[]>([])
  const gRef = useRef<SVGGElement>(null)
  const shownChapter = useRef<string>('')

  useEffect(() => {
    if (!bootDone || render !== 'photo') return
    if (chapterId === shownChapter.current) return
    shownChapter.current = chapterId
    // settle delay: let the damped scrub land before drawing
    const t = setTimeout(() => setLines(buildLines(chapterId)), docked ? 350 : 650)
    return () => clearTimeout(t)
  }, [chapterId, bootDone, docked, render])

  // reposition on resize
  useEffect(() => {
    const onResize = () => setLines(buildLines(shownChapter.current))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const g = gRef.current
    if (!g || !lines.length) return
    for (const path of g.querySelectorAll<SVGPathElement>('.callout-line')) {
      animate(svg.createDrawable(path), { draw: ['0 0', '0 1'], duration: 650, ease: 'outExpo' })
    }
    animate(g.querySelectorAll('.callout-label, .callout-dot'), {
      opacity: [0, 1],
      duration: 450,
      ease: 'outExpo',
      delay: stagger(60, { start: 250 }),
    })
  }, [lines])

  if (!bootDone || render !== 'photo') return null

  return (
    <svg
      className="pointer-events-none fixed inset-0 z-10 hidden h-full w-full lg:block"
      aria-hidden="true"
    >
      <g ref={gRef} key={lines.map((l) => l.label).join('|')}>
        {lines.map((l) => (
          <g key={l.label}>
            <circle className="callout-dot" cx={l.ax} cy={l.ay} r={3} fill="#ffb000" opacity={0} />
            <path
              className="callout-line"
              d={l.d}
              fill="none"
              stroke="#ffb000"
              strokeOpacity={0.75}
              strokeWidth={1}
            />
            <text
              className="callout-label"
              x={l.labelX}
              y={l.labelY}
              textAnchor={l.anchor}
              opacity={0}
              fill="#e8eaf0"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.14em',
              }}
            >
              {l.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  )
}
