import { useState } from 'react'
import { cn } from '@/lib/utils'

// A stack of index cards. A click, tap or key press flips the top one; a mouse only lifts it.
// (Hover and focus used to flip it too, and undid the click that followed.)
export default function HeroCardStack() {
  const [flipped, setFlipped] = useState(false)
  const [touched, setTouched] = useState(false) // no need to show that it turns any more
  const face = 'index-card absolute inset-0 flex flex-col backface-hidden'
  const text = 'ruled index-card--pad block flex-1 pr-4 [--ruled-top:0.25rem] sm:pr-6'
  const small = 'index-card--pad block py-3.5 pr-4 text-sm text-muted-foreground'

  function turn() {
    setTouched(true)
    setFlipped((f) => !f)
  }

  return (
    <div className="relative mx-auto h-[20rem] w-full max-w-[28rem] [--margin-x:2rem] sm:h-[25rem] sm:[--margin-x:3rem] sm:[--pad:1.25rem]">
      <div className="index-card absolute inset-0 translate-x-4 translate-y-5 rotate-[7deg] opacity-80" aria-hidden="true" />
      <div className="index-card absolute inset-0 translate-x-2 translate-y-2.5 rotate-[3deg]" aria-hidden="true" />
      <button
        type="button"
        data-flipped={flipped}
        onClick={turn}
        className="flip-card perspective absolute inset-0 cursor-pointer rounded-paper text-left outline-offset-4"
      >
        <span className={cn('absolute inset-0 block preserve-3d', !touched && 'peek')}>
          <span className="flip-inner absolute inset-0 block">
            <span className={face} aria-hidden={flipped}>
              <span className={small}>Question</span>
              <span className={`${text} font-display text-2xl leading-(--line) [--line:2.25rem] sm:text-[2.125rem] sm:tracking-[-0.01em] sm:[--line:3rem]`}>
                Why does a hash table give O(1) lookups on average?
              </span>
              <span className={small}>Turn over for the answer</span>
            </span>
            <span className={`${face} border-primary/40`} style={{ transform: 'rotateY(180deg)' }} aria-hidden={!flipped}>
              <span className={small}>Answer</span>
              <span className={`${text} text-lg leading-(--line) [--line:1.875rem] sm:text-xl sm:[--line:2.25rem]`}>
                The key is hashed straight to its bucket, so nothing has to be searched. Collisions must stay rare.
              </span>
              <span className={small}>Turn back to the question</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  )
}
