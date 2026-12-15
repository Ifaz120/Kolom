import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

function Face({ children, className, back = false, hidden = false, flat = false, label }) {
  return (
    <span
      aria-hidden={hidden}
      className={cn(
        'index-card index-card--pad block col-start-1 row-start-1 flex min-h-[19rem] flex-col p-6 pr-6 sm:min-h-[22rem] sm:p-10 sm:[--pad:2rem]',
        !flat && 'backface-hidden',
        className,
      )}
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <span className="block text-sm text-muted-foreground">{label}</span>
      <span className="my-auto block max-h-[22rem] overflow-y-auto py-4">{children}</span>
    </span>
  )
}

// A large index card that flips in 3D. Question on the front, answer on the back.
export default function Flashcard({ card, isFlipped, onFlip }) {
  const reduce = useReducedMotion()

  const question = <span className="block whitespace-pre-wrap break-words font-display text-2xl leading-relaxed sm:text-[2rem]">{card.title}</span>
  const answer = <span className="block whitespace-pre-wrap break-words text-lg leading-relaxed sm:text-xl">{card.content}</span>

  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={isFlipped}
      aria-label={isFlipped ? 'Answer shown. Press to see the question again' : 'Question shown. Press to reveal the answer'}
      className="perspective block w-full cursor-pointer rounded-xl text-left outline-offset-4"
    >
      {reduce ? (
        // Reduced motion: swap instantly instead of rotating.
        <span className="grid">
          <Face flat label={isFlipped ? 'Answer' : 'Question'}>
            {isFlipped ? answer : question}
          </Face>
        </span>
      ) : (
        <motion.span
          className="preserve-3d grid"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: 'spring', duration: 0.6, bounce: 0.18 }}
        >
          <Face label="Tap or press Space to reveal" hidden={isFlipped}>
            {question}
          </Face>
          <Face back label="Answer" hidden={!isFlipped} className="border-primary/40">
            {answer}
          </Face>
        </motion.span>
      )}
    </button>
  )
}
