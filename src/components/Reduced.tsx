import { CHAPTERS, frameUrl } from '../data/manifest'
import { componentByChapter } from '../data/components'
import { Records } from './Records'
import { ValueChain } from './ValueChain'
import { Closing } from './Closing'

// prefers-reduced-motion: no scrub, no boot — each chapter as a static
// representative frame with the full copy. Everything readable, nothing moves.
export function Reduced() {
  return (
    <main className="bg-void">
      <header className="border-b border-line px-5 py-10 lg:px-16">
        <p className="micro text-amber">SOLAR // PHOTOVOLTAIC MODULE — TEARDOWN 01</p>
        <h1 className="display mt-3 text-[clamp(30px,5vw,56px)] text-ink">INSIDE A SOLAR PANEL</h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-ink-dim">
          A visual deconstruction of a crystalline-silicon module, presented as static engineering
          plates (reduced-motion mode).
        </p>
      </header>
      {CHAPTERS.map((c, i) => {
        const rec = componentByChapter(c.id)
        return (
          <article key={c.id} className="grid gap-6 border-b border-line px-5 py-10 lg:grid-cols-[minmax(0,380px)_1fr] lg:px-16">
            <img
              src={frameUrl(c.representativeFrame)}
              alt={`${c.component} — exploded view frame ${c.representativeFrame}`}
              loading={i < 2 ? 'eager' : 'lazy'}
              className="w-full max-w-[380px] border border-line"
            />
            <div>
              <p className="micro text-amber">
                CH {String(i + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')}
                {rec ? ` — ${rec.index}` : ''}
              </p>
              <h2 className="display mt-2 text-[clamp(22px,3vw,36px)] text-ink">{c.title}</h2>
              <p className="micro mt-1 text-ink-faint">{c.component}</p>
              <p className="mt-4 max-w-[60ch] text-[14.5px] leading-relaxed text-ink-dim">{c.body}</p>
              <p className="mt-3 max-w-[60ch] text-[13px] leading-relaxed text-ink-dim">
                <span className="micro-xs block text-amber-dim">ENGINEERING FACT</span>
                {c.engineeringFact}
              </p>
              <p className="mt-3 max-w-[60ch] text-[13px] leading-relaxed text-ink-dim">
                <span className="micro-xs block text-amber-dim">WHY IT MATTERS</span>
                {c.whyItMatters}
              </p>
            </div>
          </article>
        )
      })}
      <Records />
      <ValueChain />
      <Closing />
    </main>
  )
}
