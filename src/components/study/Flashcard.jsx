import { useEffect, useId, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { focusIfLost } from '@/lib/focus'
import { useOverflow } from '@/lib/useOverflow'
import { cn } from '@/lib/utils'

function Face({ children, className, label, scrollRef, back = false, hidden = false, flat = false }) {
  const id = useId()
  const { overflows, atEnd, measure } = useOverflow(scrollRef, children)
  const more = overflows && !atEnd
  return (
    <div
      inert={hidden}
      className={cn(
        'index-card index-card--pad col-start-1 row-start-1 flex min-h-[17rem] min-w-0 flex-col p-6 pr-6 sm:min-h-[22rem] sm:p-10 sm:[--pad:2rem]',
        !flat && 'backface-hidden',
        className,
      )}
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      {/* Focusable so it can be read out and scrolled with the keyboard. */}
      <div
        ref={scrollRef}
        role="group"
        aria-label={label}
        aria-describedby={id}
        tabIndex={overflows ? 0 : -1}
        onScroll={measure}
        className={cn('my-auto max-h-[min(22rem,38dvh)] overflow-y-auto overscroll-contain py-4', more && 'fade-bottom')}
      >
        <div id={id}>{children}</div>
      </div>
      {overflows && (
        <p aria-hidden="true" className={cn('flex items-center gap-1 text-sm font-medium text-primary', atEnd && 'invisible')}>
          <ArrowDown className="size-4" /> More below
        </p>
      )}
    </div>
  )
}

// A large index card that flips in 3D. Question on the front, answer on the back.
// Not a button: its text has to stay readable for screen readers and scrollable by keyboard.
// Clicking it flips it, and StudySession has real buttons and keys for the same thing.
export default function Flashcard({ card, isFlipped, onFlip, onShown }) {
  const reduce = useReducedMotion()
  const cardRef = useRef(null)
  const frontRef = useRef(null)
  const backRef = useRef(null)

  useEffect(() => {
    focusIfLost(isFlipped ? backRef.current : frontRef.current, cardRef.current)
    onShown()
    // A side is shown when the card appears and when it flips, not whenever the parent re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFlipped])

  function handleClick() {
    const selection = window.getSelection()
    if (!selection.isCollapsed && cardRef.current.contains(selection.anchorNode)) return // selecting text
    onFlip()
  }

  const question = <p className="font-display text-2xl leading-relaxed whitespace-pre-wrap wrap-anywhere sm:text-[2rem]">{card.title}</p>
  const answer = <p className="text-lg leading-relaxed whitespace-pre-wrap wrap-anywhere sm:text-xl">{card.content}</p>

  return (
    <div ref={cardRef} data-testid="flashcard" data-flipped={isFlipped} onClick={handleClick} className="perspective cursor-pointer rounded-xl">
      {reduce ? (
        // Reduced motion: swap instantly instead of rotating.
        <div className="grid grid-cols-1">
          {isFlipped ? (
            <Face key="back" flat label="Answer" scrollRef={backRef}>{answer}</Face>
          ) : (
            <Face key="front" flat label="Question" scrollRef={frontRef}>{question}</Face>
          )}
        </div>
      ) : (
        <motion.div
          className="preserve-3d grid grid-cols-1"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: 'spring', duration: 0.6, bounce: 0.18 }}
        >
          <Face label="Question" hidden={isFlipped} scrollRef={frontRef}>{question}</Face>
          <Face back label="Answer" hidden={!isFlipped} scrollRef={backRef} className="border-primary/40">{answer}</Face>
        </motion.div>
      )}
    </div>
  )
}
