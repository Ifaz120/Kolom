import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { NibMark } from '@/components/common/Illustrations'
import { ink } from '@/lib/motion'
import { cn } from '@/lib/utils'

const STROKE = 'M4 16c34-11 62-11 92-4s56 9 84 1 38-8 56-4'

// The signature moment: a nib draws one stroke of ink, then lifts off. Use it rarely.
export default function InkStroke({ className, delay = 0 }) {
  const reduce = useReducedMotion()
  const path = useRef(null)
  const nib = useRef(null)

  function follow(drawn) {
    if (!nib.current) return
    const { x, y } = path.current.getPointAtLength(path.current.getTotalLength() * drawn)
    nib.current.setAttribute('transform', `translate(${x} ${y})`)
  }
  useEffect(() => follow(0), [])

  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className={cn('overflow-visible text-margin', className)}>
      <motion.path
        ref={path}
        d={STROKE}
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, pathSpacing: 2, opacity: 0 }}
        animate={{ pathLength: 1, pathSpacing: 2, opacity: 1 }}
        transition={{ ...ink, delay, opacity: { duration: 0.01, delay } }}
        onUpdate={({ pathLength }) => follow(pathLength)}
      />
      {!reduce && (
        <g ref={nib}>
          <motion.g
            className="text-primary"
            initial={{ opacity: 0, x: 6, y: -10 }}
            animate={{ opacity: [0, 1, 1, 0], x: [6, 0, 0, 10], y: [-10, 0, 0, -14] }}
            transition={{ delay: Math.max(0, delay - 0.15), duration: ink.duration + 0.45, times: [0, 0.11, 0.78, 1] }}
          >
            {/* The tip of the nib sits on 0,0 and leans like a right-handed pen. */}
            <g transform="rotate(38)">
              <NibMark x="-16" y="-29.5" width="32" height="32" />
            </g>
          </motion.g>
        </g>
      )}
    </svg>
  )
}
