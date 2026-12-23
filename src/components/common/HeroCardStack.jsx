import { useState } from 'react'

// A stack of index cards. A click, tap or key press flips the top one; a mouse only lifts it.
// (Hover and focus used to flip it too, and undid the click that followed.)
export default function HeroCardStack() {
  const [flipped, setFlipped] = useState(false)
  const face = 'index-card absolute inset-0 flex flex-col [--margin-x:2rem] backface-hidden'
  const text = 'ruled index-card--pad block flex-1 pr-5'
  const small = 'index-card--pad block py-3.5 pr-5 text-sm'
  return (
    <div className="relative mx-auto h-[19rem] w-full max-w-[24rem] sm:h-[22rem]">
      <div className="index-card absolute inset-0 translate-x-4 translate-y-5 rotate-[7deg] opacity-80 [--margin-x:2rem]" aria-hidden="true" />
      <div className="index-card absolute inset-0 translate-x-2 translate-y-2.5 rotate-[3deg] [--margin-x:2rem]" aria-hidden="true" />
      <button
        type="button"
        data-flipped={flipped}
        onClick={() => setFlipped((f) => !f)}
        className="flip-card perspective absolute inset-0 cursor-pointer rounded-paper text-left outline-offset-4"
      >
        <span className="flip-inner absolute inset-0 block">
          <span className={face} aria-hidden={flipped}>
            <span className={`${small} text-muted-foreground`}>Question</span>
            <span className={`${text} font-display text-2xl leading-(--line) [--line:2.25rem] [--ruled-top:0.25rem] sm:text-[1.7rem] sm:[--line:2.5rem]`}>Why does a hash table give O(1) lookups on average?</span>
            <span className={`${small} text-muted-foreground`}>Click or tap to see the answer</span>
          </span>
          <span className={`${face} border-primary/40`} style={{ transform: 'rotateY(180deg)' }} aria-hidden={!flipped}>
            <span className={`${small} text-muted-foreground`}>Answer</span>
            <span className={`${text} text-lg leading-(--line) [--line:2rem] [--ruled-top:0.25rem]`}>
              The key is hashed straight to a bucket, so we jump to it instead of scanning, as long as collisions stay few.
            </span>
            <span className={`${small} text-muted-foreground`}>Click or tap to turn it back</span>
          </span>
        </span>
      </button>
    </div>
  )
}
