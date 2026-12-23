import { Link } from 'react-router-dom'
import { BookOpen, PencilLine } from 'lucide-react'
import PaperStack from '@/components/cards/PaperStack'
import { Button } from '@/components/ui/button'

// One deck as a pile of index cards. The more cards, the thicker the pile.
export default function DeckTile({ name, count }) {
  const q = encodeURIComponent(name)
  return (
    <PaperStack count={count}>
      <div className="index-card hover-lift [--margin-x:1.5rem]">
        {/* Room for a name of two lines. A short name leaves the last line blank, like a real card. */}
        <div className="ruled index-card--pad h-[7.5rem] pr-4">
          <h3 className="line-clamp-2 font-display text-h3 leading-(--line) font-semibold wrap-anywhere" title={name}>{name}</h3>
          <p className="text-muted-foreground">
            {count} {count === 1 ? 'card' : 'cards'}
          </p>
        </div>
        <div className="index-card--pad flex gap-2 py-3 pr-3">
          <Button asChild size="sm" variant="secondary" className="flex-1">
            <Link to={`/notes?tab=study&deck=${q}`} aria-label={`Study ${name}`}>
              <BookOpen /> Study
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost" className="flex-1">
            <Link to={`/notes?tab=manage&deck=${q}`} aria-label={`Manage ${name}`}>
              <PencilLine /> Manage
            </Link>
          </Button>
        </div>
      </div>
    </PaperStack>
  )
}
