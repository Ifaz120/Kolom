import { cn } from '@/lib/utils'

// Chips: "All" + each deck. Controlled via `value` ('' = all) and `onDeckChange`.
export default function DeckFilter({ decks, value, onDeckChange, totalCount }) {
  const chip = (active) =>
    cn(
      'inline-flex min-h-9 max-w-full pointer-coarse:min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-[scale,background-color,color,border-color] duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-input/60 text-muted-foreground hover:border-primary/60 hover:bg-accent hover:text-foreground',
    )
  return (
    <div role="group" aria-label="Filter by deck" className="flex flex-wrap gap-2">
      <button type="button" className={chip(value === '')} aria-pressed={value === ''} onClick={() => onDeckChange('')}>
        All <span className="tabular-nums">{totalCount}</span>
      </button>
      {decks.map((d) => (
        <button
          key={d.name}
          type="button"
          className={chip(value === d.name)}
          aria-pressed={value === d.name}
          onClick={() => onDeckChange(d.name)}
          title={d.name}
        >
          <span className="truncate">{d.name}</span> <span className="tabular-nums">{d.cards.length}</span>
        </button>
      ))}
    </div>
  )
}
