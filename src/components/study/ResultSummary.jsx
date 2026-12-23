import { RefreshCw, Repeat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ScoreRing from '@/components/study/ScoreRing'

function messageFor(ratio) {
  if (ratio === 1) return 'Every card, first time. Close the book.'
  if (ratio >= 0.8) return 'Strong session. A few cards to tighten up.'
  if (ratio >= 0.5) return 'Getting there. One more round on the missed ones will help.'
  return 'This deck needs more time, and that is fine. Go again.'
}

export default function ResultSummary({ total, knownCount, missedCards, onRetryMissed, onStudyAgain, onChooseDeck }) {
  const ratio = total ? knownCount / total : 0
  return (
    <div className="surface mx-auto flex max-w-xl flex-col items-center gap-6 p-5 text-center sm:p-8">
      <ScoreRing known={knownCount} total={total} />
      <div>
        <h2 tabIndex={-1} className="text-h2 font-semibold outline-none">Session complete</h2>
        <p className="mt-1 text-muted-foreground">{messageFor(ratio)}</p>
      </div>

      {missedCards.length > 0 && (
        <div className="w-full text-left">
          <h3 className="mb-2 text-h3 font-semibold text-margin">To review ({missedCards.length})</h3>
          <ul className="divide-y border-y">
            {missedCards.map((c) => (
              <li key={c.id} className="py-2.5 wrap-anywhere">
                {c.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        {missedCards.length > 0 && (
          <Button size="lg" onClick={onRetryMissed}>
            <Repeat /> Retry missed cards
          </Button>
        )}
        {onStudyAgain && (
          <Button size="lg" variant="outline" onClick={onStudyAgain}>
            <RefreshCw /> Study again
          </Button>
        )}
        <Button size="lg" variant="ghost" onClick={onChooseDeck}>
          Choose a deck
        </Button>
      </div>
    </div>
  )
}
