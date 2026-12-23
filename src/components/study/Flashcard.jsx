import { useEffect, useId, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { focusIfLost } from '@/lib/focus'
import { useOverflow } from '@/lib/useOverflow'
import { flip } from '@/lib/motion'
import { cn } from '@/lib/utils'

const QUESTION_LINES = '[--line:2.25rem] sm:[--line:3rem]'
const ANSWER_LINES = '[--line:2rem] sm:[--line:2.25rem]'

function Face({ children, className, label, deck, scrollRef, back = false, hidden = false, flat = false, lines }) {
  const id = useId()
  const { overflows, atEnd, measure } = useOverflow(scrollRef, children)
  const more = overflows && !atEnd
  return (
    <div
      inert={hidden}
      className={cn(
        'index-card has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col sm:[--margin-x:3.5rem] sm:[--pad:1.5rem]',
        !flat && 'backface-hidden',
        className,
      )}
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <p className="index-card--pad flex items-baseline justify-between gap-4 pt-4 pr-5 pb-3 text-sm text-muted-foreground sm:pr-10">
        <span>{label}</span>
        <span className="min-w-0 truncate" title={deck}>{deck}</span>
      </p>
      {/* Focusable so it can be read out and scrolled with the keyboard. The ring goes around the card.
          touch-pan-y: up and down scrolls the text, sideways is left for the swipe. */}
      <div
        ref={scrollRef}
        role="group"
        aria-label={label}
        aria-describedby={id}
        tabIndex={overflows ? 0 : -1}
        onScroll={measure}
        className={cn('min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain outline-none', more && 'fade-bottom')}
      >
        {/* The lines belong to the text, so they scroll with it. */}
        <div id={id} className={cn('ruled index-card--pad min-h-full pr-5 [--ruled-top:0.25rem] sm:pr-10', lines)}>
          {children}
        </div>
      </div>
      {overflows && (
        <p aria-hidden="true" className={cn('index-card--pad flex items-center gap-1 pt-2 pb-3 text-sm font-medium text-primary', atEnd && 'invisible')}>
          <ArrowDown className="size-4" /> More below
        </p>
      )}
    </div>
  )
}

// A large index card that flips in 3D and fills its parent. Question on the front, answer on the back.
// Not a button: its text has to stay readable for screen readers and scrollable by keyboard.
// Clicking it flips it, and StudySession has real buttons and keys for the same thing.
export default function Flashcard({ card, isFlipped, onFlip }) {
  const reduce = useReducedMotion()
  const cardRef = useRef(null)
  const frontRef = useRef(null)
  const backRef = useRef(null)

  useEffect(() => {
    focusIfLost(isFlipped ? backRef.current : frontRef.current, cardRef.current)
  }, [isFlipped])

  function handleClick() {
    const selection = window.getSelection()
    if (!selection.isCollapsed && cardRef.current.contains(selection.anchorNode)) return // selecting text
    onFlip()
  }

  const question = <p className="font-display text-2xl leading-(--line) whitespace-pre-wrap wrap-anywhere sm:text-[2rem]">{card.title}</p>
  const answer = <p className="text-lg leading-(--line) whitespace-pre-wrap wrap-anywhere sm:text-xl">{card.content}</p>
  const sides = 'grid h-full grid-cols-1 grid-rows-[minmax(0,1fr)]'

  return (
    <div ref={cardRef} data-testid="flashcard" data-flipped={isFlipped} onClick={handleClick} className="perspective h-full cursor-pointer rounded-paper">
      {reduce ? (
        // Reduced motion: swap instantly instead of rotating.
        <div className={sides}>
          {isFlipped ? (
            <Face key="back" flat label="Answer" deck={card.deck} lines={ANSWER_LINES} scrollRef={backRef}>{answer}</Face>
          ) : (
            <Face key="front" flat label="Question" deck={card.deck} lines={QUESTION_LINES} scrollRef={frontRef}>{question}</Face>
          )}
        </div>
      ) : (
        <motion.div className={cn('preserve-3d', sides)} initial={false} animate={{ rotateY: isFlipped ? 180 : 0 }} transition={flip}>
          <Face label="Question" deck={card.deck} lines={QUESTION_LINES} hidden={isFlipped} scrollRef={frontRef}>{question}</Face>
          <Face back label="Answer" deck={card.deck} lines={ANSWER_LINES} hidden={!isFlipped} scrollRef={backRef} className="border-primary/40">{answer}</Face>
        </motion.div>
      )}
    </div>
  )
}
