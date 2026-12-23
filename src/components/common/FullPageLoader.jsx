import { motion, useReducedMotion } from 'motion/react'
import { NibMark } from '@/components/common/Illustrations'

// A nib writing a line of ink.
export default function FullPageLoader({ label = 'Loading…' }) {
  const reduce = useReducedMotion()
  return (
    <div role="status" aria-live="polite" className="appear-late flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
      <div className="relative h-16 w-44">
        <svg viewBox="0 0 176 64" className="absolute inset-0 size-full" fill="none" aria-hidden="true">
          <motion.path
            d="M6 52c18-18 30 4 46-10s24-18 38-6 26 12 40-6 24-4 38-10"
            stroke="var(--margin)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: 'easeInOut', repeat: reduce ? 0 : Infinity, repeatType: 'reverse', repeatDelay: 0.3 }}
          />
        </svg>
        <motion.div
          className="absolute -top-1 left-0 text-primary"
          initial={false}
          animate={reduce ? { x: 150 } : { x: [0, 150], y: [0, -6, 4, -2] }}
          transition={{ duration: 1.4, ease: 'easeInOut', repeat: reduce ? 0 : Infinity, repeatType: 'reverse', repeatDelay: 0.3 }}
        >
          <NibMark className="size-8 rotate-[200deg]" />
        </motion.div>
      </div>
      <span className="text-sm">{label}</span>
    </div>
  )
}
