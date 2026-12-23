import { useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import StudyControls from '@/components/study/StudyControls'
import StudyProgress from '@/components/study/StudyProgress'
import SwipeCard from '@/components/study/SwipeCard'
import { hasAnswers, sessionProgress } from '@/lib/studySession'
import { useBackGuard } from '@/lib/useBackGuard'
import { cn } from '@/lib/utils'

// Places where keys belong to the control itself, so the study shortcuts stay out of the way.
const OWN_KEYS = 'input, textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], [role="tablist"]'
const PRESSABLE = 'button, a, summary, [role="button"], [role="switch"], [role="combobox"]'

const Key = ({ children }) => <kbd className="rounded border bg-raised px-1.5 py-0.5 font-sans">{children}</kbd>

// The rest of the pile under the card: two sheets, then one, then none for the last card.
function Pile({ left }) {
  return Array.from({ length: Math.min(left, 2) }, (_, i) => Math.min(left, 2) - i).map((depth) => (
    <span
      key={depth}
      aria-hidden="true"
      className="col-start-1 row-start-1 rounded-paper border bg-paper shadow-paper"
      style={{ transform: `translateY(${depth * 6}px) rotate(${depth === 1 ? -0.6 : 0.8}deg)` }}
    />
  ))
}

// Focus mode: the card owns the screen, with its progress above and its buttons below.
// Session state lives in Notes. `onCardGone` runs when a card has finished leaving.
export default function StudySession({ session, card, dispatch, onPause, onCardGone }) {
  const [confirmEnd, setConfirmEnd] = useState(false)
  const { flipped, turn, lastAction } = session
  const progress = sessionProgress(session)

  const flip = () => dispatch({ type: 'flip' })
  const known = () => dispatch({ type: 'known' })
  const review = () => dispatch({ type: 'review' })
  // Returns true when it asked first, so the session is still open.
  function end() {
    if (hasAnswers(session)) {
      setConfirmEnd(true)
      return true
    }
    dispatch({ type: 'end' })
    return false
  }
  useBackGuard(end)

  // Space/Enter flip, ← review again, → got it, Esc ends the session.
  useEffect(() => {
    function onKey(e) {
      // defaultPrevented: a menu, dialog or tooltip already used this key (for example Esc to close).
      if (e.defaultPrevented || confirmEnd || !card || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.(OWN_KEYS)) return
      const press = (e.key === ' ' || e.key === 'Enter') && !e.target.closest?.(PRESSABLE)
      const action = press ? flip : { Escape: end, ArrowLeft: review, ArrowRight: known }[e.key]
      if (!action) return
      e.preventDefault()
      if (!e.repeat) action() // holding a key down counts once
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="overflow-x-clip">
      <div className="mx-auto flex h-dvh min-h-[18rem] w-full max-w-2xl flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 sm:pt-6 sm:pb-6 short:gap-2 short:py-3">
        <h1 className="sr-only">Study session</h1>
        <header className="flex items-center gap-3 sm:gap-5">
          <Button variant="ghost" size="icon" className="-ml-2 text-muted-foreground" onClick={end} aria-label="End session" disabled={!card}>
            <X className="size-5" />
          </Button>
          <StudyProgress {...progress} />
        </header>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-6 short:gap-4">
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] sm:max-h-[32rem]">
            <Pile left={session.queue.length - 1} />
            <AnimatePresence custom={lastAction} onExitComplete={onCardGone}>
              {card && <SwipeCard key={turn} card={card} isFlipped={flipped} onFlip={flip} onKnown={known} onReview={review} />}
            </AnimatePresence>
          </div>

          <div className={cn('space-y-2 short:flex short:items-center short:gap-3 short:space-y-0', !card && 'invisible')}>
            <StudyControls isFlipped={flipped} onFlip={flip} onKnown={known} onReview={review} />
            <div className={cn('flex min-h-11 items-center justify-between gap-4 text-sm text-muted-foreground short:shrink-0', !flipped && 'short:hidden')}>
              <p className="hidden pointer-fine:block short:hidden">
                <Key>Space</Key> flip · <Key>←</Key> review again · <Key>→</Key> got it · <Key>Esc</Key> end
              </p>
              <p className="pointer-fine:hidden short:hidden">{flipped ? 'Or swipe the card left or right.' : 'Tap the card to flip it.'}</p>
              {flipped && (
                <Button variant="ghost" size="sm" className="-mr-2.5 short:mr-0" onClick={flip}>
                  Show question
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={confirmEnd} onOpenChange={setConfirmEnd}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End this session?</AlertDialogTitle>
            <AlertDialogDescription>
              {progress.done} of {progress.total} cards are done. If you end now, you start over next time. You can pause instead and
              come back to it while this page stays open.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction variant="ghost" className="text-destructive hover:text-destructive" onClick={() => dispatch({ type: 'end' })}>
              End session
            </AlertDialogAction>
            <Button variant="outline" onClick={onPause}>
              Pause
            </Button>
            <AlertDialogCancel variant="default">Keep studying</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
