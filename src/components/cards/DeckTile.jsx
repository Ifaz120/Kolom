import { Link } from 'react-router-dom'
import { BookOpen, PencilLine } from 'lucide-react'
import { Button } from '@/components/ui/button'

// A small stack of index cards for one deck.
export default function DeckTile({ name, count }) {
  const q = encodeURIComponent(name)
  return (
    <div className="relative pb-3 pr-2">
      <span className="absolute inset-0 translate-x-2 translate-y-2.5 rotate-[1.5deg] rounded-paper border bg-paper shadow-paper" aria-hidden="true" />
      <span className="absolute inset-0 translate-x-1 translate-y-1.5 -rotate-[1deg] rounded-paper border bg-paper" aria-hidden="true" />
      <div className="index-card index-card--pad hover-lift relative flex h-full flex-col gap-4 p-5 [--margin-x:1.5rem]">
        <div className="min-w-0">
          <h3 className="truncate font-display text-h3 font-semibold" title={name}>{name}</h3>
          <p className="text-sm text-muted-foreground">
            {count} {count === 1 ? 'card' : 'cards'}
          </p>
        </div>
        <div className="mt-auto flex gap-2">
          <Button asChild size="sm" className="flex-1">
            <Link to={`/notes?tab=study&deck=${q}`}>
              <BookOpen /> Study
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="flex-1">
            <Link to={`/notes?tab=manage&deck=${q}`}>
              <PencilLine /> Manage
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
