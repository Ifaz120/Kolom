import { ArrowDownWideNarrow, ArrowUpNarrowWide, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import DeckFilter from '@/components/cards/DeckFilter'

// Search, order and deck in one place.
export default function CardToolbar({ search, onSearchChange, sort, onSortChange, decks, deck, onDeckChange, totalCount }) {
  const newest = sort === 'newest'
  return (
    <div className="surface space-y-1.5 p-2">
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search cards"
            className="pl-9"
          />
        </div>
        <Button
          variant="ghost"
          className="h-11"
          onClick={() => onSortChange(newest ? 'oldest' : 'newest')}
          aria-label={`Sort order: ${sort} first. Press to switch`}
        >
          {newest ? <ArrowDownWideNarrow /> : <ArrowUpNarrowWide />} {newest ? 'Newest' : 'Oldest'}
        </Button>
      </div>
      <DeckFilter decks={decks} value={deck} onDeckChange={onDeckChange} totalCount={totalCount} />
    </div>
  )
}
