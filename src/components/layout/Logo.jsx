import { Link } from 'react-router-dom'
import { NibMark } from '@/components/common/Illustrations'
import { cn } from '@/lib/utils'

export default function Logo({ className, to = '/', showBangla = true, size = 'md' }) {
  const big = size === 'lg'
  return (
    <Link
      to={to}
      aria-label="Kolom home"
      className={cn('group inline-flex items-center gap-2.5 rounded-lg outline-offset-4', className)}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:-rotate-12',
          big ? 'size-11' : 'size-9',
        )}
      >
        <NibMark className={big ? 'size-8' : 'size-6'} />
      </span>
      <span className="flex items-baseline gap-2 leading-none">
        <span className={cn('font-display font-semibold tracking-tight', big ? 'text-3xl' : 'text-[1.4rem]')}>Kolom</span>
        {showBangla && (
          <span lang="bn" className={cn('font-bangla font-medium text-margin', big ? 'text-xl' : 'text-[0.95rem]')}>
            কলম
          </span>
        )}
      </span>
    </Link>
  )
}
