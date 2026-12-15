import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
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
  const longAnswer = card.content.length > 110 || card.content.includes('\n')

  return (
    <article
      className={cn(
        'index-card index-card--pad hover-lift flex h-full flex-col gap-3 p-5 pr-4',
        isEditing && 'ring-2 ring-primary',
      )}
    >
      <h3 className="break-words font-display text-xl leading-snug font-semibold sm:text-[1.35rem]">{card.title}</h3>
      <div>
        <p className={cn('whitespace-pre-wrap break-words text-muted-foreground', !expanded && 'line-clamp-2')}>{card.content}</p>
        {longAnswer && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="mt-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {expanded ? 'Hide answer' : 'Show answer'}
          </button>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <div className="flex min-w-0 items-center gap-2">
          <Badge variant="secondary" className="max-w-[9rem] truncate">{card.deck}</Badge>
          <span className="shrink-0 text-xs text-muted-foreground">{formatDate(card.createdAt)}</span>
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
