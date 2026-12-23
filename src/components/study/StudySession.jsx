import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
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
import Flashcard from '@/components/study/Flashcard'
import StudyControls from '@/components/study/StudyControls'
import StudyProgress from '@/components/study/StudyProgress'
import { hasAnswers, sessionProgress } from '@/lib/studySession'
import { scrollBehavior } from '@/lib/utils'

// Slide-out feedback: "Got it" glows green, "Review again" tilts away.
const cardVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0, rotate: 0, boxShadow: '0 0 0 0 rgba(43,101,68,0)' },
  exit: (action) =>
    action === 'known'
      ? { opacity: 0, x: 60, scale: 1.02, pointerEvents: 'none', boxShadow: '0 0 0 6px rgba(43,101,68,0.35)', transition: { duration: 0.28 } }
      : { opacity: 0, x: -60, rotate: -5, pointerEvents: 'none', transition: { duration: 0.28 } },
}

// Places where keys belong to the control itself, so the study shortcuts stay out of the way.
const OWN_KEYS = 'input, textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], [role="tablist"]'
const PRESSABLE = 'button, a, summary, [role="button"], [role="switch"], [role="combobox"]'

const Key = ({ children }) => <kbd className="rounded border bg-raised px-1.5 py-0.5 font-sans">{children}</kbd>

// The card on screen, its buttons and its keyboard shortcuts. Session state lives in Notes.
export default function StudySession({ session, card, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false)
  const { flipped, turn, lastAction } = session
  const progress = sessionProgress(session)
  const deskRef = useRef(null)

  const flip = () => dispatch({ type: 'flip' })
  const known = () => dispatch({ type: 'known' })
  const review = () => dispatch({ type: 'review' })
  const end = () => (hasAnswers(session) ? setConfirmEnd(true) : dispatch({ type: 'end' }))

  // Keep the card and its buttons on screen: on a phone, one or the other can be scrolled away.
  const showDesk = () => deskRef.current?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })

  // Space/Enter flip, ← review again, → got it, Esc ends the session.
  useEffect(() => {
    function onKey(e) {
      // defaultPrevented: a menu, dialog or tooltip already used this key (for example Esc to close).
      if (e.defaultPrevented || confirmEnd || e.metaKey || e.ctrlKey || e.altKey) return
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
    <div className="mx-auto max-w-2xl space-y-5">
      <div ref={deskRef} className="scroll-mt-20 scroll-mb-3 space-y-5">
        <StudyProgress {...progress} />

        <AnimatePresence mode="wait" custom={lastAction} initial={false}>
          {card && (
            <motion.div
              key={turn}
              custom={lastAction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="rounded-paper"
            >
              <Flashcard card={card} isFlipped={flipped} onFlip={flip} onShown={showDesk} />
            </motion.div>
          )}
        </AnimatePresence>

        <StudyControls isFlipped={flipped} onFlip={flip} onKnown={known} onReview={review} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={end}>
          End session
        </Button>
        {flipped && (
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={flip}>
            Show question
          </Button>
        )}
        <p className="hidden text-sm text-muted-foreground md:block">
          <Key>Space</Key> flip · <Key>←</Key> review again · <Key>→</Key> got it · <Key>Esc</Key> end
        </p>
      </div>

      <AlertDialog open={confirmEnd} onOpenChange={setConfirmEnd}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End this session?</AlertDialogTitle>
            <AlertDialogDescription>
              {progress.done} of {progress.total} cards are done. Progress isn&apos;t saved, so you would start over next time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep studying</AlertDialogCancel>
            <AlertDialogAction onClick={() => dispatch({ type: 'end' })}>End session</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
