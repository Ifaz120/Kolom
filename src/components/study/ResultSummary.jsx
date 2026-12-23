import { motion } from 'motion/react'
import { Layers, RefreshCw, Repeat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import InkStroke from '@/components/common/InkStroke'
import { settle } from '@/lib/motion'

function messageFor(ratio) {
  if (ratio === 1) return 'Every card, first time. Close the book.'
  if (ratio >= 0.8) return 'Strong session. A few cards to tighten up.'
  if (ratio >= 0.5) return 'Getting there. One more round on the missed ones will help.'
  return 'This deck needs more time, and that is fine. Go again.'
}

// The end of a session: the score, underlined in ink, then what to do next.
export default function ResultSummary({ total, knownCount, missedCards, onRetryMissed, onStudyAgain, onChooseDeck }) {
  const ratio = total ? knownCount / total : 0
  const missed = missedCards.length > 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={settle}
      className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-10 px-4 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      <div className="text-center">
        <h1 tabIndex={-1} className="text-h3 font-semibold outline-none">Session complete</h1>
        <p className="mx-auto mt-6 w-fit">
          <span className="block font-display text-display font-semibold tabular-nums">
            {knownCount} <span className="text-muted-foreground">of {total}</span>
          </span>
          <InkStroke delay={0.35} className="mt-1 w-full min-w-48" />
          <span className="mt-3 block text-muted-foreground">known first time</span>
        </p>
        <p className="mx-auto mt-6 max-w-md text-lg">{messageFor(ratio)}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {missed && (
            <Button size="lg" onClick={onRetryMissed}>
              <Repeat /> Retry missed cards
            </Button>
          )}
          {!missed && (
            <Button size="lg" onClick={onChooseDeck}>
              <Layers /> Choose a deck
            </Button>
          )}
          {onStudyAgain && (
            <Button size="lg" variant="outline" onClick={onStudyAgain}>
              <RefreshCw /> Study again
            </Button>
          )}
          {missed && (
            <Button size="lg" variant="ghost" onClick={onChooseDeck}>
              Choose a deck
            </Button>
          )}
        </div>
      </div>

      {missed && (
        <section aria-labelledby="missed-title">
          <h2 id="missed-title" className="mb-3 text-h3 font-semibold">
            Look at {missedCards.length === 1 ? 'this one' : `these ${missedCards.length}`} again
          </h2>
          <ul className="surface divide-y px-5 sm:px-6">
            {missedCards.map((c) => (
              <li key={c.id} className="py-4">
                <p className="font-display text-lg leading-relaxed font-medium wrap-anywhere">{c.title}</p>
                <p className="mt-1 line-clamp-3 whitespace-pre-line wrap-anywhere text-muted-foreground">{c.content}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </motion.div>
  )
}
