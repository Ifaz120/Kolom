import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

// The mark a card gets as it leaves: "Got it" or "Review again".
export default function Stamp({ className, children, ...props }) {
  return (
    <motion.p
      aria-hidden="true"
      className={cn('pointer-events-none absolute top-14 z-10 flex items-center gap-2 rounded-lg border-2 border-current bg-paper px-3 py-1.5 text-lg font-semibold [&_svg]:size-5', className)}
      {...props}
    >
      {children}
    </motion.p>
  )
}
