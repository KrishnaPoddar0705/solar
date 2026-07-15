import { useUI } from '../sequence/store'
import { CHAPTERS } from '../data/manifest'
import { jumpToChapter } from '../sequence/engine'

// Left chapter rail — numbered 01..09, click jumps to the chapter's settled frame.
export function Rail() {
  const { chapterId, bootDone } = useUI()
  if (!bootDone) return null
  return (
    <nav
      aria-label="Chapters"
      className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-[7px] lg:flex"
    >
      {CHAPTERS.map((c, i) => {
        const active = c.id === chapterId
        return (
          <button
            key={c.id}
            onClick={() => jumpToChapter(c)}
            className="group flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left"
          >
            <span
              className={`micro-xs w-5 transition-colors duration-300 ${active ? 'text-amber' : 'text-ink-faint group-hover:text-ink-dim'}`}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span
              className={`h-px transition-all duration-300 ${active ? 'w-7 bg-amber' : 'w-4 bg-line-strong group-hover:w-6'}`}
            />
            <span
              className={`micro-xs whitespace-nowrap bg-void/80 px-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${active ? 'text-amber' : 'text-ink-dim'}`}
            >
              {c.component}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
