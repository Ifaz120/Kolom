import { useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useOverflow } from '@/lib/useOverflow'
import { cn, formatDate } from '@/lib/utils'

function IconAction({ label, onClick, disabled, children, className }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" onClick={onClick} disabled={disabled} aria-label={label} className={className}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export default function CardItem({ card, onEdit, onDelete, isEditing = false, disabled = false }) {
  const [expanded, setExpanded] = useState(false)
  const answerRef = useRef(null)
  const { overflows } = useOverflow(answerRef, card.content)

  return (
    <article
      className={cn(
        'index-card hover-lift flex h-full flex-col',
        isEditing && 'ring-2 ring-primary',
      )}
    >
      <div className="ruled index-card--pad flex-1 pr-4 pb-2">
        <h3 className="wrap-anywhere font-display text-h3 leading-(--line) font-semibold">{card.title}</h3>
        <p ref={answerRef} className={cn('whitespace-pre-wrap wrap-anywhere text-muted-foreground', !expanded && 'line-clamp-2')}>{card.content}</p>
        {(overflows || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="hit-area font-medium text-primary underline-offset-4 hover:underline"
          >
            {expanded ? 'Hide answer' : 'Show answer'}
          </button>
        )}
      </div>
      <div className="index-card--pad flex items-center justify-between gap-2 py-2 pr-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Badge variant="secondary" className="max-w-[min(9rem,100%)] shrink" title={card.deck}>
            <span className="truncate">{card.deck}</span>
          </Badge>
          <span className="shrink-0 text-sm text-muted-foreground">{formatDate(card.createdAt)}</span>
        </div>
        <div className="flex shrink-0">
          <IconAction label="Edit card" onClick={() => onEdit(card)} disabled={disabled}>
            <Pencil />
          </IconAction>
          <IconAction label="Delete card" onClick={() => onDelete(card)} disabled={disabled} className="text-destructive hover:text-destructive">
            <Trash2 />
          </IconAction>
        </div>
      </div>
    </article>
  )
}
