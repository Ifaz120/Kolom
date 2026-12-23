import { useEffect, useMemo, useRef } from 'react'
import StudySetup from '@/components/study/StudySetup'
import StudySession from '@/components/study/StudySession'
import ResultSummary from '@/components/study/ResultSummary'
import { focusIfLost } from '@/lib/focus'
import { currentId } from '@/lib/studySession'
import { deckOf, groupByDeck, shuffle } from '@/lib/utils'

// Setup, session or result. The session itself is a reducer in Notes (React state only; nothing
// is saved to Firestore), so it is still here after a visit to the Manage tab.
export default function StudyTab({ cards, deck, onDeckChange, session, dispatch, shuffleOn, onShuffleChange }) {
  const decks = useMemo(() => groupByDeck(cards), [cards])
  const available = useMemo(() => (deck ? cards.filter((c) => deckOf(c) === deck) : cards), [cards, deck])
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])

  // When a session ends its controls disappear, so move keyboard focus to the new heading.
  const lastPhase = useRef(session.phase)
  const headingArea = useRef(null)
  useEffect(() => {
    if (lastPhase.current !== session.phase) focusIfLost(headingArea.current?.querySelector('h2'))
    lastPhase.current = session.phase
  }, [session.phase])

  function start(ids, sourceIds = ids) {
    dispatch({ type: 'start', ids: shuffleOn ? shuffle(ids) : ids, sourceIds })
  }

  if (session.phase === 'session') {
    return <StudySession session={session} card={byId.get(currentId(session))} dispatch={dispatch} />
  }

  if (session.phase === 'result') {
    const missedCards = session.missed.filter((id) => byId.has(id)).map((id) => byId.get(id))
    const again = session.sourceIds.filter((id) => byId.has(id))
    return (
      <div ref={headingArea}>
        <ResultSummary
          total={session.total}
          knownCount={session.known.length}
          missedCards={missedCards}
          onRetryMissed={() => start(missedCards.map((c) => c.id), session.sourceIds)}
          onStudyAgain={again.length > 0 ? () => start(again) : undefined}
          onChooseDeck={() => dispatch({ type: 'end' })}
        />
      </div>
    )
  }

  return (
    <div ref={headingArea}>
      <StudySetup
        decks={decks}
        totalCount={cards.length}
        deck={deck}
        shuffleOn={shuffleOn}
        availableCount={available.length}
        onDeckChange={onDeckChange}
        onShuffleChange={onShuffleChange}
        onStart={() => start(available.map((c) => c.id))}
      />
    </div>
  )
}
