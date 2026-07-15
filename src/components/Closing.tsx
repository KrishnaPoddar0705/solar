const STATS = [
  { v: '~600 GW', k: 'GLOBAL CAPACITY ADDED, 2024', s: 'IEA / BNEF EST.' },
  { v: '<$0.09/W', k: 'MODULE SPOT PRICE, 2025', s: 'PVINSIGHTS' },
  { v: '~7%', k: 'OF GLOBAL ELECTRICITY', s: 'EMBER, 2024' },
  { v: '−0.4%/YR', k: 'TYPICAL POWER DEGRADATION OVER A 30-YEAR LIFE', s: 'NREL' },
]

export function Closing() {
  return (
    <section className="relative z-20 border-t border-line bg-graphite px-5 py-16 lg:px-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="micro text-amber">SECTOR 03 — SOLAR</p>
        <h2 className="display mt-3 max-w-[24ch] text-[clamp(26px,3.6vw,44px)] text-ink">
          THE CHEAPEST ELECTRICITY IN HISTORY IS A LAMINATED SHEET OF GLASS
        </h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.k} className="framed bg-void/60 p-4">
              <p className="font-mono text-[22px] font-bold text-amber">{s.v}</p>
              <p className="micro mt-2 leading-relaxed text-ink-dim">{s.k}</p>
              <p className="micro-xs mt-2">{s.s}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href="https://theunicornlabs.com/deep-tech/"
            className="micro border border-amber bg-amber px-5 py-3 font-bold text-void transition-shadow hover:shadow-[0_0_24px_rgba(255,176,0,0.4)]"
          >
            EXPLORE ALL 10 SECTORS ↗
          </a>
          <a
            href="https://theunicornlabs.com/orbital/"
            className="micro border border-amber px-5 py-3 text-amber hover:bg-amber-faint"
          >
            ORBITAL — SPACE
          </a>
          <a
            href="https://theunicornlabs.com/ai-era/"
            className="micro border border-amber px-5 py-3 text-amber hover:bg-amber-faint"
          >
            AISTACK — AI
          </a>
        </div>
      </div>
      <footer className="mx-auto mt-14 max-w-6xl border-t border-line pt-5">
        <p className="micro-xs">
          © 2026 THE UNICORN LABS — SOLAR TEARDOWN 01. RENDER SEQUENCE: 61 FRAMES · DATA: TYPICAL
          2024–25 PRODUCTION VALUES, MARKED EST. WHERE RANGED.
        </p>
      </footer>
    </section>
  )
}
