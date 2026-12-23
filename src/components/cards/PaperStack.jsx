import { cn, sheetsFor } from '@/lib/utils'

const LEAN = [0, 1.2, -0.9, 1.7, -1.4] // degrees; a pile is never perfectly straight

// Puts its child on a pile of cards. The more cards in the deck, the thicker the pile.
export default function PaperStack({ count, className, children }) {
  const under = sheetsFor(count) - 1
  return (
    <div className={cn('relative isolate', className)} style={{ paddingBottom: under * 4 }}>
      {Array.from({ length: under }, (_, i) => under - i).map((depth) => (
        <span
          key={depth}
          aria-hidden="true"
          className="absolute inset-x-0 top-0 rounded-paper border bg-paper shadow-paper"
          style={{ bottom: under * 4, transform: `translateY(${depth * 5}px) rotate(${LEAN[depth]}deg)` }}
        />
      ))}
      <div className="relative">{children}</div>
    </div>
  )
}
