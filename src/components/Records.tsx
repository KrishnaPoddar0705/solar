import { useState } from 'react'
import { COMPONENTS } from '../data/components'
import { CHAPTERS, frameUrl } from '../data/manifest'
import { jumpToChapter } from '../sequence/engine'
import type { ComponentRecord } from '../data/types'

// The paper section: engineering records for every component — the
// "engineering document" register of the dashboard. Warm paper, mono
// indices, unit costs and masses, hover-expanded records.
export function Records() {
  const [active, setActive] = useState<ComponentRecord>(COMPONENTS[2]) // cells — the cost center

  const seekTo = (rec: ComponentRecord) => {
    setActive(rec)
  }

  const replay = (rec: ComponentRecord) => {
    const ch = CHAPTERS.find((c) => c.id === rec.chapterId)
    if (ch) {
      window.scrollTo({ top: 0 })
      jumpToChapter(ch)
    }
  }

  return (
    <section id="records" className="paper relative z-20 px-5 py-16 lg:px-16 lg:py-24">
      <header className="mx-auto max-w-6xl">
        <p className="micro" style={{ color: '#b07514' }}>
          DWG NO. SOL-580-72HC / REV C — BILL OF MATERIALS
        </p>
        <h2 className="display mt-3 text-[clamp(30px,4.5vw,54px)]">ENGINEERING RECORDS</h2>
        <p className="mt-3 max-w-[68ch] text-[14.5px] leading-relaxed" style={{ color: 'rgba(42,39,33,.75)' }}>
          Reference module: 72-cell (144 half-cut) M10 monocrystalline, ≈580 W, 2278 × 1134 × 30
          mm, ≈28 kg, glass-backsheet construction. Select a record; figures are typical 2024–25
          production values.
        </p>
      </header>

      <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-[320px_1fr]">
        {/* record index */}
        <div className="flex flex-col">
          {COMPONENTS.map((rec) => {
            const isActive = rec.id === active.id
            return (
              <button
                key={rec.id}
                onMouseEnter={() => seekTo(rec)}
                onClick={() => seekTo(rec)}
                className={`flex cursor-pointer items-baseline gap-3 border-b px-2 py-3 text-left transition-colors ${
                  isActive ? 'bg-[rgba(176,117,20,0.10)]' : 'hover:bg-[rgba(42,39,33,0.05)]'
                }`}
                style={{ borderColor: 'rgba(58,54,47,.25)' }}
              >
                <span className="micro-xs w-10 shrink-0" style={{ color: isActive ? '#b07514' : undefined }}>
                  {rec.index}
                </span>
                <span
                  className="font-mono text-[11px] tracking-[0.08em]"
                  style={{ color: isActive ? '#2a2721' : 'rgba(42,39,33,.65)' }}
                >
                  {rec.name}
                </span>
              </button>
            )
          })}
        </div>

        {/* active record */}
        <article className="framed relative bg-[rgba(255,253,248,0.5)] p-6 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="micro-xs" style={{ color: '#b07514' }}>
                RECORD {active.index}
              </p>
              <h3 className="display mt-1 text-[clamp(20px,2.4vw,30px)]">{active.name}</h3>
              <p className="mt-1 font-mono text-[11px] tracking-[0.04em]" style={{ color: 'rgba(42,39,33,.7)' }}>
                {active.material}
              </p>
            </div>
            <img
              src={frameUrl(CHAPTERS.find((c) => c.id === active.chapterId)?.representativeFrame ?? 1)}
              alt=""
              loading="lazy"
              className="h-28 w-auto border object-cover"
              style={{ borderColor: 'rgba(58,54,47,.3)', aspectRatio: '9/16', objectPosition: 'center' }}
            />
          </div>

          <dl className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {active.spec.map((s) => (
              <div key={s.k} className="flex items-baseline justify-between gap-4 border-b py-1.5" style={{ borderColor: 'rgba(58,54,47,.18)' }}>
                <dt className="micro-xs shrink-0">{s.k}</dt>
                <dd className="text-right font-mono text-[11px]" style={{ color: '#2a2721' }}>
                  {s.v}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="border p-3" style={{ borderColor: 'rgba(58,54,47,.25)' }}>
              <p className="micro-xs">COST SHARE</p>
              <p className="mt-1 font-mono text-[15px] font-bold" style={{ color: '#b07514' }}>
                {active.costShare}
              </p>
            </div>
            <div className="border p-3" style={{ borderColor: 'rgba(58,54,47,.25)' }}>
              <p className="micro-xs">MASS SHARE</p>
              <p className="mt-1 font-mono text-[15px] font-bold" style={{ color: '#b07514' }}>
                {active.massShare}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-[13px] leading-relaxed" style={{ color: 'rgba(42,39,33,.8)' }}>
            <p>
              <span className="micro-xs block" style={{ color: '#b07514' }}>FAILURE MODES</span>
              {active.failureModes}
            </p>
            <p>
              <span className="micro-xs block" style={{ color: '#b07514' }}>VALUE-CHAIN NOTE</span>
              {active.chainNote}
            </p>
            <p className="micro-xs">
              KEY SUPPLIERS — <span style={{ color: '#2a2721' }}>{active.suppliers.join(' · ')}</span>
            </p>
          </div>

          <button
            onClick={() => replay(active)}
            className="micro mt-6 cursor-pointer border px-3 py-2 transition-colors hover:bg-[rgba(176,117,20,0.12)]"
            style={{ borderColor: '#b07514', color: '#b07514' }}
          >
            ▴ VIEW IN SEQUENCE
          </button>
        </article>
      </div>
    </section>
  )
}
