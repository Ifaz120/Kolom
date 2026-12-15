import { NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

// NavLink whose active state is a hand-drawn ink stroke that glides between items (layoutId).
export default function InkNavLink({ to, end, children, onClick, className, layoutId = 'nav-ink' }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'relative inline-flex min-h-10 items-center rounded-lg px-3 text-[0.95rem] font-medium transition-colors',
          isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
          className,
        )
      }
    >
      {({ isActive }) => (
        <>
          {children}
          {isActive && (
            <motion.span layoutId={layoutId} className="pointer-events-none absolute inset-x-2 -bottom-0.5 h-2 text-margin" aria-hidden="true">
              <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="size-full overflow-visible">
                <motion.path
                  d="M1 5.500C14 1.500 24 7 38 4S62 2 74 5s17-2 25-1.500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.200"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              </svg>
            </motion.span>
          )}
        </>
      )}
    </NavLink>
  )
}
