import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import StudySetup from '@/components/study/StudySetup'
import Flashcard from '@/components/study/Flashcard'
import StudyControls from '@/components/study/StudyControls'
import StudyProgress from '@/components/study/StudyProgress'
import ResultSummary from '@/components/study/ResultSummary'
import { deckOf, groupByDeck, shuffle } from '@/lib/utils'

// Slide-out feedback: "Got it" glows green, "Review again" tilts away.
const cardVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0, rotate: 0, boxShadow: '0 0 0 0 rgba(63,125,88,0)' },
  exit: (action) =>
    action === 'known'
      ? { opacity: 0, x: 60, scale: 1.02, boxShadow: '0 0 0 6px rgba(63,125,88,0.35)', transition: { duration: 0.28 } }
      : { opacity: 0, x: -60, rotate: -5, transition: { duration: 0.28 } },
}

// All session state lives here (React state only; nothing is saved to Firestore).
export default function StudyTab({ cards, deck, onDeckChange }) {
  const [phase, setPhase] = useState('setup') // 'setup' | 'session' | 'result'
  const [shuffleOn, setShuffleOn] = useState(true)
  const [queue, setQueue] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [known, setKnown] = useState([]) // ids known on the first try
  const [missed, setMissed] = useState([]) // ids marked "Review again" at least once
  const [sessionTotal, setSessionTotal] = useState(0)
  const [lastAction, setLastAction] = useState('known')

  const decks = useMemo(() => groupByDeck(cards), [cards])
  const available = useMemo(() => (deck ? cards.filter((c) => deckOf(c) === deck) : cards), [cards, deck])

  const startSession = useCallback(
    (list) => {
      const q = shuffleOn ? shuffle(list) : list
      setQueue(q)
      setSessionTotal(q.length)
      setCurrentIndex(0)
      setIsFlipped(false)
      setKnown([])
      setMissed([])
      setPhase('session')
    },
    [shuffleOn],
  )

  const current = queue[currentIndex]

  const advance = useCallback(
    (nextQueue) => {
      setIsFlipped(false)
      if (currentIndex + 1 >= nextQueue.length) {
        setPhase('result')
      } else {
        setCurrentIndex(currentIndex + 1)
      }
    },
    [currentIndex],
  )

  const handleFlip = useCallback(() => setIsFlipped((f) => !f), [])

  const handleKnown = useCallback(() => {
    if (!current) return
    setLastAction('known')
    setKnown((k) => (k.includes(current.id) || missed.includes(current.id) ? k : [...k, current.id]))
    advance(queue)
  }, [advance, current, missed, queue])

  const handleReview = useCallback(() => {
    if (!current) return
    setLastAction('review')
    setMissed((m) => (m.includes(current.id) ? m : [...m, current.id]))
    const nextQueue = [...queue, current] // re-queue at the end of the round
    setQueue(nextQueue)
    advance(nextQueue)
  }, [advance, current, queue])

  const endSession = useCallback(() => setPhase('setup'), [])

  // Keyboard: Space/Enter flip, ← review again, → got it, Esc ends the session.
  useEffect(() => {
    if (phase !== 'session') return
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') return endSession()
      if (e.target.closest?.('button, a, input, textarea, select, [role="combobox"], [role="tab"]')) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleFlip()
      } else if (e.key === 'ArrowLeft' && isFlipped) handleReview()
      else if (e.key === 'ArrowRight' && isFlipped) handleKnown()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, isFlipped, handleFlip, handleKnown, handleReview, endSession])

  if (phase === 'setup') {
    return (
      <StudySetup
        decks={decks}
        totalCount={cards.length}
        deck={deck}
        shuffleOn={shuffleOn}
        availableCount={available.length}
        onDeckChange={onDeckChange}
        onShuffleChange={setShuffleOn}
        onStart={() => startSession(available)}
      />
    )
  }

  if (phase === 'result') {
    const missedCards = cards.filter((c) => missed.includes(c.id))
    return (
      <ResultSummary
        total={sessionTotal}
        knownCount={known.length}
        missedCards={missedCards}
        onRetryMissed={() => startSession(missedCards)}
        onStudyAgain={() => startSession(available)}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <StudyProgress currentIndex={currentIndex} total={queue.length} knownCount={known.length} reviewCount={missed.length} />

      <AnimatePresence mode="wait" custom={lastAction} initial={false}>
        {current && (
          <motion.div
            key={`${currentIndex}-${current.id}`}
            custom={lastAction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="rounded-xl"
          >
            <Flashcard card={current} isFlipped={isFlipped} onFlip={handleFlip} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sticky bottom-3 z-10 rounded-xl bg-background/80 p-1 backdrop-blur-md sm:static sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <StudyControls isFlipped={isFlipped} onFlip={handleFlip} onKnown={handleKnown} onReview={handleReview} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={endSession}>
          End session
        </Button>
        <p className="hidden text-xs text-muted-foreground md:block">
          <kbd className="rounded border bg-card px-1.5 py-0.5 font-sans">Space</kbd> flip ·{' '}
          <kbd className="rounded border bg-card px-1.5 py-0.5 font-sans">←</kbd> review again ·{' '}
          <kbd className="rounded border bg-card px-1.5 py-0.5 font-sans">→</kbd> got it ·{' '}
          <kbd className="rounded border bg-card px-1.5 py-0.5 font-sans">Esc</kbd> end
        </p>
      </div>
    </div>
  )
}
