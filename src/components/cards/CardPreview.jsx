import { motion, useReducedMotion } from 'motion/react'
import { flip } from '@/lib/motion'
import { cn } from '@/lib/utils'

function Side({ label, deck, text, empty, back = false, className }) {
  return (
    <div
      className={cn('index-card backface-hidden col-start-1 row-start-1 flex min-w-0 flex-col [--line:1.75rem] [--margin-x:2rem]', back && 'border-primary/40')}
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <p className="index-card--pad flex justify-between gap-3 pt-2.5 pb-1.5 pr-4 text-sm text-muted-foreground">
        <span>{label}</span>
        <span className="min-w-0 truncate">{deck}</span>
      </p>
      <div className="ruled index-card--pad h-[5.75rem] pr-4 [--ruled-top:0.25rem]">
        <p className={cn('line-clamp-3 leading-(--line) whitespace-pre-wrap wrap-anywhere', className, !text && 'text-muted-foreground')}>{text || empty}</p>
      </div>
    </div>
  )
}

// The card as it will look, while it is being written. It turns to the side you are writing on.
// Hidden from screen readers: it only repeats the form fields.
export default function CardPreview({ title, content, deck, side }) {
  const reduce = useReducedMotion()
  return (
    <div className="perspective" aria-hidden="true" data-testid="preview" data-side={side}>
      <motion.div
        className="preserve-3d grid grid-cols-1"
        initial={false}
        animate={{ rotateY: side === 'back' ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : flip}
      >
        <Side label="Question" deck={deck} text={title} empty="Your question goes here." className="font-display text-xl" />
        <Side back label="Answer" deck={deck} text={content} empty="And the answer goes on the back." />
      </motion.div>
    </div>
  )
}
