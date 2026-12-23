import { CircleUserRound, LogOut } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function UserMenu({ email, onOpenAccount, onSignOut, disabled, triggerRef }) {
  const initial = (email?.[0] ?? '?').toUpperCase()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label="Account menu"
          className="flex size-10 pointer-coarse:size-11 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground outline-offset-2 transition-[scale,background-color] duration-150 ease-out hover:bg-primary/88 active:scale-95 motion-reduce:active:scale-100"
        >
          {initial}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-64">
          <span className="block text-sm text-muted-foreground">Signed in as</span>
          <span className="block truncate font-medium" title={email}>{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onOpenAccount}>
          <CircleUserRound /> Account details
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onSignOut} disabled={disabled}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
