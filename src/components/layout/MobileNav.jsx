import { LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import InkNavLink from '@/components/layout/InkNavLink'

export default function MobileNav({ open, onOpenChange, links, user, onSignOut, signingOut }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[80vw] max-w-xs">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Kolom</SheetTitle>
          <SheetDescription className="truncate">{user ? user.email : 'Private flashcards for .ac.bd students'}</SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
          {links.map((l) => (
            <InkNavLink
              key={l.to}
              to={l.to}
              end={l.end}
              layoutId="nav-ink-mobile"
              className="min-h-12 text-lg"
              onClick={() => onOpenChange(false)}
            >
              {l.label}
            </InkNavLink>
          ))}
        </nav>
        {user && (
          <div className="mt-auto space-y-3 p-4">
            <Separator />
            <Button variant="outline" size="lg" className="w-full" onClick={onSignOut} disabled={signingOut}>
              <LogOut /> Sign out
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
