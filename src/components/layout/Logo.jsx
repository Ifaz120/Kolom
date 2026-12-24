import { Link } from 'react-router-dom'
import { NibMark } from '@/components/common/Illustrations'
import { cn } from '@/lib/utils'

// The nib leans the way a pen is held, and straightens up under the mouse.
export default function Logo({ className, to = '/' }) {
  return (
    <Link to={to} className={cn('group inline-flex min-h-11 items-center gap-2 rounded-lg outline-offset-4', className)}>
      <NibMark className="size-8 rotate-[24deg] text-primary transition-[rotate] duration-300 ease-out group-hover:rotate-0 motion-reduce:transition-none" />
      <span className="flex items-baseline gap-2 leading-none">
        <span className="font-display text-2xl font-semibold tracking-tight">Kolom</span>
        <span lang="bn" className="font-bangla text-[1.0625rem] font-medium text-margin">
          কলম
        </span>
      </span>
      <span className="sr-only">home</span>
    </Link>
  )
}
