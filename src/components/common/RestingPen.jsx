import { NibMark } from '@/components/common/Illustrations'
import { cn } from '@/lib/utils'

// A pen lying on the sheet, its tip at the end of the last word. It points away from the writing,
// toward the hand that holds it, so it never covers the text above.
// Put it right after the word, inside a `relative` span. `className` sets how long the pen is.
export default function RestingPen({ className = 'h-[26rem]' }) {
  return (
    <span className="absolute bottom-[0.55em] left-1 size-0" aria-hidden="true">
      <svg viewBox="-60 -420 120 420" className={cn('absolute bottom-0 left-0 aspect-[2/7] max-w-none origin-bottom -translate-x-1/2 rotate-[142deg] text-primary [--nib-cut:var(--paper)]', className)}>
        <path d="M-22-92h44l5-26v-302h-54v302Z" fill="var(--ink)" />
        <path d="M-27-128h54v9h-54Z" fill="var(--margin)" />
        <NibMark x="-57.500" y="-106" width="115" height="115" />
      </svg>
    </span>
  )
}
