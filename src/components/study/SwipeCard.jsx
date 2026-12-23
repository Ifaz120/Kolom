import { useEffect, useRef } from 'react'
import { motion, useDragControls, useIsPresent, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { Check, RotateCcw } from 'lucide-react'
import Flashcard from '@/components/study/Flashcard'
import { settle, throwOut } from '@/lib/motion'
import { COMMIT_AT, swipeResult } from '@/lib/swipe'
import { cn } from '@/lib/utils'

const STAY = { left: 0, right: 0 } // with dragElastic: gives a little, then pulls back

function Stamp({ opacity, className, children }) {
  return (
    <motion.p
      aria-hidden="true"
      style={{ opacity }}
      className={cn('pointer-events-none absolute top-14 z-10 flex items-center gap-2 rounded-lg border-2 border-current bg-paper px-3 py-1.5 text-lg font-semibold [&_svg]:size-5', className)}
    >
      {children}
    </motion.p>
  )
}

// The card on top of the pile. On touch it follows the finger once it is flipped: right for "Got
// it", left for "Review again". Buttons and keys send it out along the same path.
export default function SwipeCard({ card, isFlipped, onFlip, onKnown, onReview }) {
  const reduce = useReducedMotion()
  const isPresent = useIsPresent()
  const controls = useDragControls()
  const ref = useRef(null)
  const width = useRef(400)
  const dragged = useRef(false)

  const x = useMotionValue(0)
  const rotate = useTransform(x, [-400, 400], reduce ? [0, 0] : [-7, 7])
  const progress = useTransform(x, (v) => v / (width.current * COMMIT_AT))
  const knownStamp = useTransform(progress, [0.15, 1], [0, 1])
  const reviewStamp = useTransform(progress, [-1, -0.15], [1, 0])

  useEffect(() => {
    width.current = ref.current.offsetWidth
  }, [])

  function handlePointerDown(e) {
    dragged.current = false
    // A mouse selects text here instead, and has the buttons and keys.
    if (e.pointerType !== 'mouse') controls.start(e)
  }

  function handleDragEnd(e, { offset, velocity }) {
    if (!isFlipped || e.type === 'pointercancel') return // cancelled: the browser took over to scroll
    const result = swipeResult({ offset: offset.x, velocity: velocity.x, width: width.current })
    if (result === 'known') onKnown()
    if (result === 'review') onReview()
  }

  const leave = (action) =>
    reduce
      ? { opacity: 0, transition: { duration: 0.15 } }
      : {
          x: (action === 'known' ? 1.25 : -1.25) * width.current,
          opacity: 0,
          transition: { ...throwOut, opacity: { duration: 0.2, delay: 0.08 } },
        }

  return (
    <motion.div
      ref={ref}
      inert={!isPresent}
      className={cn('relative col-start-1 row-start-1 min-h-0 min-w-0 touch-pan-y', !isPresent && 'z-10')}
      style={{ x, rotate }}
      drag="x"
      dragListener={false}
      dragControls={controls}
      dragConstraints={isFlipped ? false : STAY}
      dragElastic={0.12}
      dragSnapToOrigin
      dragTransition={{ bounceStiffness: 420, bounceDamping: 34 }}
      onPointerDown={handlePointerDown}
      onDragStart={() => {
        dragged.current = true
      }}
      onDragEnd={handleDragEnd}
      onClickCapture={(e) => {
        if (dragged.current) e.stopPropagation() // the end of a drag is not a tap
      }}
      variants={{ enter: { opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.97 }, rest: { opacity: 1, y: 0, scale: 1 }, leave }}
      initial="enter"
      animate="rest"
      exit="leave"
      transition={settle}
    >
      <Flashcard card={card} isFlipped={isFlipped} onFlip={onFlip} />
      {isFlipped && (
        <>
          <Stamp opacity={knownStamp} className="left-14 -rotate-6 text-success sm:left-20">
            <Check /> Got it
          </Stamp>
          <Stamp opacity={reviewStamp} className="right-5 rotate-6 text-margin sm:right-10">
            <RotateCcw /> Review again
          </Stamp>
        </>
      )}
    </motion.div>
  )
}
