import { cn } from '@/lib/utils'

// Chips: "All" + each deck. Controlled via `value` ('' = all) and `onDeckChange`.
export default function DeckFilter({ decks, value, onDeckChange, totalCount }) {
  const chip = (active) =>
    cn(
      'inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors active:scale-[0.97]',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground',
    )
  return (
    <div role="group" aria-label="Filter by deck" className="flex flex-wrap gap-2">
      <button type="button" className={chip(value === '')} aria-pressed={value === ''} onClick={() => onDeckChange('')}>
        All <span className="opacity-70">{totalCount}</span>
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
          <span className="truncate">{d.name}</span> <span className="opacity-70">{d.cards.length}</span>
        </button>
      ))}
    </div>
  )
}
