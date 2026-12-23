import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn, scrollBehavior } from '@/lib/utils'

// One row of deck chips that scrolls sideways, however many decks there are.
// "All" + each deck. Controlled via `value` ('' = all) and `onDeckChange`.
export default function DeckFilter({ decks, value, onDeckChange, totalCount }) {
  const row = useRef(null)
  const [more, setMore] = useState({ left: false, right: false })

  const measure = useCallback(() => {
    const { scrollLeft, clientWidth, scrollWidth } = row.current
    const next = { left: scrollLeft > 2, right: scrollLeft + clientWidth < scrollWidth - 2 }
    setMore((m) => (m.left === next.left && m.right === next.right ? m : next))
  }, [])

  useEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(row.current)
    return () => observer.disconnect()
  }, [measure, decks])

  // Bring the chosen deck into view, for example when it came from the dashboard. Only this row
  // moves: scrollIntoView would move the page too.
  useEffect(() => {
    const chip = row.current.querySelector('[aria-pressed="true"]')
    if (!chip) return
    const { offsetLeft, offsetWidth } = chip
    const { scrollLeft, clientWidth } = row.current
    const room = 48 // the fade and the arrow
    if (offsetLeft < scrollLeft + room) row.current.scrollLeft = offsetLeft - room
    else if (offsetLeft + offsetWidth > scrollLeft + clientWidth - room) row.current.scrollLeft = offsetLeft + offsetWidth - clientWidth + room
  }, [value, decks])

  const chip = (name, label, count) => (
    <button
      key={name}
      type="button"
      className={cn(
        'inline-flex h-9 max-w-56 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-[scale,background-color,color,border-color] duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100 pointer-coarse:h-11',
        value === name
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-input/60 text-muted-foreground hover:border-primary/60 hover:bg-accent hover:text-foreground',
      )}
      aria-pressed={value === name}
      onClick={() => onDeckChange(name)}
      title={name || undefined}
    >
      <span className="truncate">{label}</span> <span className="tabular-nums">{count}</span>
    </button>
  )

  // For a mouse, which has no easy way to scroll sideways. The keyboard moves along the chips.
  const arrow = (side, Icon) =>
    more[side] && (
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => row.current.scrollBy({ left: (side === 'left' ? -0.8 : 0.8) * row.current.clientWidth, behavior: scrollBehavior() })}
        className={cn(
          'absolute inset-y-0 my-auto hidden size-8 items-center justify-center rounded-full border bg-raised text-foreground shadow-paper transition-colors hover:text-primary pointer-fine:flex',
          side === 'left' ? 'left-0' : 'right-0',
        )}
      >
        <Icon className="size-4" />
      </button>
    )

  return (
    <div className="relative min-w-0">
      <div
        ref={row}
        role="group"
        aria-label="Filter by deck"
        onScroll={measure}
        className={cn('relative flex gap-2 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none]', more.left && 'fade-left', more.right && 'fade-right')}
      >
        {chip('', 'All', totalCount)}
        {decks.map((d) => chip(d.name, d.name, d.cards.length))}
      </div>
      {arrow('left', ChevronLeft)}
      {arrow('right', ChevronRight)}
    </div>
  )
}
