import { useEffect, useMemo, useRef, useState } from 'react'
import { PencilLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import EmptyState from '@/components/common/EmptyState'
import StudySetup from '@/components/study/StudySetup'
import StudySession from '@/components/study/StudySession'
import ResultSummary from '@/components/study/ResultSummary'
import { focusIfLost } from '@/lib/focus'
import { currentId } from '@/lib/studySession'
import { deckOf, groupByDeck, shuffle } from '@/lib/utils'

// Setup, session or result. The session itself is a reducer in Notes (React state only; nothing
// is saved to Firestore), so it is still here after a visit to the Manage tab.
export default function StudyTab({ cards, deck, onDeckChange, session, dispatch, shuffleOn, onShuffleChange, onManage }) {
  const decks = useMemo(() => groupByDeck(cards), [cards])
  const available = useMemo(() => (deck ? cards.filter((c) => deckOf(c) === deck) : cards), [cards, deck])
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])

  // The result waits until the last card has left the desk.
  const [cleared, setCleared] = useState(session.phase === 'result')
  const view = session.phase === 'result' && !cleared ? 'session' : session.phase

  // When a session ends its controls disappear, so move keyboard focus to the new heading.
  const lastView = useRef(view)
  const headingArea = useRef(null)
  useEffect(() => {
    if (lastView.current !== view) {
      focusIfLost(headingArea.current?.querySelector('h1, h2'))
      window.scrollTo(0, 0)
    }
    lastView.current = view
  }, [view])

  function start(ids, sourceIds = ids) {
    setCleared(false)
    dispatch({ type: 'start', ids: shuffleOn ? shuffle(ids) : ids, sourceIds })
  }

  if (view === 'session') {
    return (
      <StudySession
        session={session}
        card={byId.get(currentId(session))}
        dispatch={dispatch}
        onPause={onManage}
        onCardGone={() => {
          if (session.phase === 'result') setCleared(true)
        }}
      />
    )
  }

  if (view === 'result') {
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

  if (cards.length === 0) {
    return (
      <EmptyState
        title="Nothing to study yet."
        description="Write a card first. A question on the front, the answer on the back."
        action={
          <Button size="lg" onClick={onManage}>
            <PencilLine /> Write your first card
          </Button>
        }
      />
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
