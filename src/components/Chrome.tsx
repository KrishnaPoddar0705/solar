import { useEffect, useState } from 'react'
import { useUI, setState } from '../sequence/store'
import { FRAME_COUNT, CHAPTERS } from '../data/manifest'
import { setDocked, jumpToChapter, chapterIndex } from '../sequence/engine'

const WORDMARK = 'SOLAR // PHOTOVOLTAIC MODULE — TEARDOWN 01'

export function Header() {
  const { docked, bootDone, render } = useUI()
  const [utc, setUtc] = useState('')
  useEffect(() => {
    const tick = () => setUtc(new Date().toISOString().slice(11, 19) + ' UTC')
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-12 items-center justify-between border-b border-line bg-void/75 px-4 backdrop-blur-[6px] lg:px-6">
      <div className="flex items-center gap-3">
        <span className="boot-rule h-px w-8 origin-left bg-amber-dim" />
        <a href="https://theunicornlabs.com/deep-tech/" className="micro text-ink-dim hover:text-amber">
          ◂ INDEX
        </a>
        <span aria-hidden="true" className="micro select-none text-ink">
          {WORDMARK.split('').map((ch, i) => (
            <span key={i} className="wordmark-char">
              {ch}
            </span>
          ))}
        </span>
        <span className="sr-only">{WORDMARK}</span>
      </div>
      <div className="boot-meta flex items-center gap-4">
        <span className="micro hidden text-ink-faint sm:inline">{utc}</span>
        {bootDone && (
          <span className="flex items-center border border-line" role="group" aria-label="Render mode">
            <button
              onClick={() => setState({ render: 'photo' })}
              className={`micro cursor-pointer px-2.5 py-1.5 transition-colors ${
                render === 'photo' ? 'bg-amber-faint text-amber' : 'text-ink-faint hover:text-ink-dim'
              }`}
            >
              PHOTO
            </button>
            <button
              onClick={() => setState({ render: '3d' })}
              className={`micro cursor-pointer border-l border-line px-2.5 py-1.5 transition-colors ${
                render === '3d' ? 'bg-amber-faint text-amber' : 'text-ink-faint hover:text-ink-dim'
              }`}
            >
              3D
            </button>
          </span>
        )}
        {bootDone && (
          <button
            onClick={() => setDocked(!docked)}
            className={`micro cursor-pointer border px-2.5 py-1.5 transition-colors ${
              docked
                ? 'border-amber bg-amber-faint text-amber'
                : 'border-line text-ink-dim hover:border-amber-dim hover:text-amber'
            }`}
          >
            {docked ? '● UNDOCK' : '○ DOCK CONSOLE'}
          </button>
        )}
      </div>
    </header>
  )
}

// Bottom HUD: frame readout, progress ticks, chapter step buttons (dock mode).
export function Hud() {
  const { frame, chapterId, cached, docked, bootDone } = useUI()
  if (!bootDone) return null
  const idx = chapterIndex(chapterId)
  const pct = Math.round(((frame - 1) / (FRAME_COUNT - 1)) * 100)
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 flex h-11 items-center justify-between border-t border-line bg-void/75 px-4 backdrop-blur-[6px] lg:px-6">
      <div className="boot-meta flex items-center gap-3">
        <span className="micro text-ink-dim">
          FRAME {String(frame).padStart(3, '0')} / {String(FRAME_COUNT).padStart(3, '0')}
        </span>
        <span className="micro hidden text-ink-faint sm:inline">· {pct}%</span>
        {cached < FRAME_COUNT && (
          <span className="micro-xs blink text-amber-dim">
            CACHING {String(cached).padStart(3, '0')}/{FRAME_COUNT}
          </span>
        )}
      </div>
      <div className="boot-meta flex items-center gap-1.5">
        {docked && (
          <>
            <button
              onClick={() => idx > 0 && jumpToChapter(CHAPTERS[idx - 1])}
              className="micro cursor-pointer border border-line px-2 py-1 text-ink-dim hover:border-amber-dim hover:text-amber"
            >
              ◂ PREV
            </button>
            <button
              onClick={() => idx < CHAPTERS.length - 1 && jumpToChapter(CHAPTERS[idx + 1])}
              className="micro mr-3 cursor-pointer border border-line px-2 py-1 text-ink-dim hover:border-amber-dim hover:text-amber"
            >
              NEXT ▸
            </button>
          </>
        )}
        {CHAPTERS.map((c, i) => (
          <span
            key={c.id}
            className={`h-[3px] w-5 transition-colors duration-300 ${i <= idx ? 'bg-amber' : 'bg-line'}`}
          />
        ))}
      </div>
    </footer>
  )
}

export function ScrollHint() {
  const { bootDone, docked } = useUI()
  const { frame } = useUI()
  if (!bootDone || docked || frame > 3) return null
  return (
    <div className="scroll-hint pointer-events-none fixed bottom-16 left-1/2 z-30 -translate-x-1/2 opacity-0">
      <p className="micro text-ink-dim">
        SCROLL TO DECONSTRUCT <span className="blink text-amber">▾</span>
      </p>
    </div>
  )
}
