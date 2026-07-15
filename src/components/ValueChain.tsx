import { useState } from 'react'
import { CHAIN_NODES, CHAIN_EDGES } from '../data/valuechain'
import type { ChainNode } from '../data/types'

// explicit label placement — the spine and downstream rows are too dense
// for a single above/below rule
const LABEL_POS: Record<string, 'above' | 'below'> = {
  quartz: 'below',
  polysilicon: 'above',
  'ingot-wafer': 'below',
  cell: 'above',
  module: 'below',
  inverter: 'above',
  structure: 'below',
  epc: 'above',
  grid: 'below',
}

const TIER_COLOR: Record<ChainNode['tier'], string> = {
  feedstock: 'rgba(232,234,240,0.5)',
  upstream: '#ffb000',
  midstream: '#ffb000',
  component: '#35d0d6',
  module: '#ffb000',
  downstream: 'rgba(232,234,240,0.75)',
  market: '#6fe3a5',
}

// Quartz → grid, hand-laid SVG node graph. Every node is clickable intel.
export function ValueChain() {
  const [active, setActive] = useState<ChainNode>(CHAIN_NODES[4]) // module
  const nodeById = (id: string) => CHAIN_NODES.find((n) => n.id === id)!

  return (
    <section id="value-chain" className="relative z-20 border-t border-line bg-void px-5 py-16 lg:px-16 lg:py-24">
      <header className="mx-auto max-w-6xl">
        <p className="micro text-amber">QUARTZ → GRID</p>
        <h2 className="display mt-3 text-[clamp(30px,4.5vw,54px)] text-ink">THE VALUE CHAIN</h2>
        <p className="mt-3 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-dim">
          The manufacturing spine runs left to right; component inputs feed the module from above.
          Select any node — amber marks the silicon spine, cyan the component inputs.
        </p>
      </header>

      <div className="mx-auto mt-10 grid max-w-6xl gap-6 lg:grid-cols-[1fr_340px]">
        <div className="framed overflow-x-auto bg-graphite/60 p-4">
          <svg viewBox="0 0 170 80" className="h-auto w-full min-w-[760px]">
            {/* edges */}
            {CHAIN_EDGES.map((e) => {
              const a = nodeById(e.from)
              const b = nodeById(e.to)
              const isActive = active.id === e.from || active.id === e.to
              // elbow path: horizontal then vertical then horizontal
              const midX = (a.x + b.x) / 2
              return (
                <path
                  key={`${e.from}-${e.to}`}
                  className={isActive ? 'chain-edge-active' : undefined}
                  d={`M ${a.x + 3} ${a.y} L ${midX} ${a.y} L ${midX} ${b.y} L ${b.x - 3} ${b.y}`}
                  fill="none"
                  stroke={isActive ? '#ffb000' : 'rgba(232,234,240,0.18)'}
                  strokeWidth={isActive ? 0.35 : 0.22}
                  strokeDasharray={isActive ? undefined : '1 0.8'}
                />
              )
            })}
            {/* nodes */}
            {CHAIN_NODES.map((n) => {
              const isActive = n.id === active.id
              return (
                <g
                  key={n.id}
                  onClick={() => setActive(n)}
                  className="cursor-pointer"
                  transform={`translate(${n.x}, ${n.y})`}
                >
                  <circle
                    r={isActive ? 2.1 : 1.5}
                    fill={isActive ? '#ffb000' : '#101014'}
                    stroke={TIER_COLOR[n.tier]}
                    strokeWidth={0.35}
                  />
                  {isActive && (
                    <circle r={3.1} fill="none" stroke="#ffb000" strokeWidth={0.18} opacity={0.6} />
                  )}
                  <text
                    x={n.id === 'quartz' ? -2.5 : n.id === 'grid' ? 2.5 : 0}
                    y={(LABEL_POS[n.id] ?? (n.y < 40 ? 'above' : 'below')) === 'above' ? -3.6 : 5.6}
                    textAnchor={n.id === 'quartz' ? 'start' : n.id === 'grid' ? 'end' : 'middle'}
                    fill={isActive ? '#e8eaf0' : 'rgba(232,234,240,0.55)'}
                    style={{ fontSize: '2.3px', fontFamily: 'var(--font-mono)', letterSpacing: '0.12px' }}
                  >
                    {n.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        <aside className="framed bg-graphite/60 p-5">
          <p className="micro-xs text-amber-dim">NODE — {active.tier.toUpperCase()}</p>
          <h3 className="display mt-1.5 text-[22px] text-ink">{active.label}</h3>
          <div className="mt-4 space-y-4 text-[12.5px] leading-relaxed text-ink-dim">
            <p>
              <span className="micro-xs block text-ink-faint">FUNCTION</span>
              {active.fn}
            </p>
            <p>
              <span className="micro-xs block text-ink-faint">MARKET</span>
              {active.market}
            </p>
            <p>
              <span className="micro-xs block text-amber-dim">BOTTLENECK</span>
              {active.bottleneck}
            </p>
            <p className="micro-xs leading-relaxed">
              OPERATORS — <span className="text-ink-dim">{active.operators.join(' · ')}</span>
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
