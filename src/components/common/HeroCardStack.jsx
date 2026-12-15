import { useState } from 'react'

// A stack of index cards. The top card flips (hover, focus or tap) to reveal the answer.
export default function HeroCardStack() {
  const [flipped, setFlipped] = useState(false)
  const face = 'index-card index-card--pad absolute inset-0 flex flex-col justify-between p-6 [--margin-x:2rem] backface-hidden'
  return (
    <div className="relative mx-auto h-[19rem] w-full max-w-[24rem] sm:h-[22rem]">
      <div className="index-card absolute inset-0 translate-x-4 translate-y-5 rotate-[7deg] opacity-80 [--margin-x:2rem]" aria-hidden="true" />
      <div className="index-card absolute inset-0 translate-x-2 translate-y-2.5 rotate-[3deg] [--margin-x:2rem]" aria-hidden="true" />
      <button
        type="button"
        data-flipped={flipped}
        aria-pressed={flipped}
        aria-label="Sample flashcard. Press to flip between question and answer"
        onMouseEnter={() => setFlipped(true)}
        onMouseLeave={() => setFlipped(false)}
        onFocus={() => setFlipped(true)}
        onBlur={() => setFlipped(false)}
        onClick={() => setFlipped((f) => !f)}
        className="flip-card perspective absolute inset-0 -rotate-[2deg] cursor-pointer rounded-xl text-left outline-offset-4"
      >
        <span className="flip-inner absolute inset-0 block">
          <span className={face}>
            <span className="block text-sm text-muted-foreground">CSE-2340 · Question</span>
            <span className="block font-display text-2xl leading-snug sm:text-[1.7rem]">Why does a hash table give O(1) lookups on average?</span>
            <span className="block text-sm text-muted-foreground">Hover or tap to reveal</span>
          </span>
          <span className={`${face} border-primary/40`} style={{ transform: 'rotateY(180deg)' }} aria-hidden={!flipped}>
            <span className="block text-sm text-muted-foreground">Answer</span>
            <span className="block text-lg leading-relaxed">
              The key is hashed straight to a bucket, so we jump to it instead of scanning, as long as collisions stay few.
            </span>
            <span className="block text-sm font-medium text-success">Got it</span>
          </span>
        </span>
      </button>
    </div>
  )
}
