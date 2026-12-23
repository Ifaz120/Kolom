import { CircleUserRound, LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import InkNavLink from '@/components/layout/InkNavLink'

export default function MobileNav({ open, onOpenChange, links, user, onOpenAccount, onSignOut, signingOut, triggerRef }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button ref={triggerRef} variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[82vw] max-w-xs pb-[env(safe-area-inset-bottom)] [--nib-cut:var(--raised)]">
        <SheetHeader className="border-b px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4 pr-14">
          <SheetTitle className="flex items-baseline gap-2 font-display text-2xl">
            Kolom
            <span lang="bn" className="font-bangla text-[1.0625rem] font-medium text-margin">
              কলম
            </span>
          </SheetTitle>
          <SheetDescription className="truncate">{user ? user.email : 'Private flashcards for students'}</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col items-start gap-1 px-3 py-1">
          {links.map((l) => (
            <InkNavLink
              key={l.to}
              to={l.to}
              end={l.end}
              layoutId="nav-ink-mobile"
              className="min-h-13 px-2 font-display text-h2"
              onClick={() => onOpenChange(false)}
            >
              {l.label}
            </InkNavLink>
          ))}
        </nav>
        {user && (
          <div className="mt-auto space-y-2 p-5">
            <Button variant="ghost" size="lg" className="w-full" onClick={onOpenAccount}>
              <CircleUserRound /> Account details
            </Button>
            <Button variant="outline" size="lg" className="w-full" onClick={onSignOut} disabled={signingOut}>
              <LogOut /> Sign out
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
