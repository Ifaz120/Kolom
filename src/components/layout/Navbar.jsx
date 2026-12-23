import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import AccountDialog from '@/components/layout/AccountDialog'
import Logo from '@/components/layout/Logo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import MobileNav from '@/components/layout/MobileNav'
import UserMenu from '@/components/layout/UserMenu'
import InkNavLink from '@/components/layout/InkNavLink'
import { privateLinks, publicLinks } from '@/components/layout/navLinks'

export default function Navbar() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const avatarRef = useRef(null)
  const menuRef = useRef(null)

  const links = user ? privateLinks : loading ? publicLinks.slice(0, 1) : publicLinks

  function openAccount() {
    setMenuOpen(false)
    setAccountOpen(true)
  }

  // The menu that opened the dialog is gone by now, so go back to the button that opened the menu.
  function restoreFocus(e) {
    e.preventDefault()
    const visible = [avatarRef, menuRef].find(({ current }) => current?.getClientRects().length)
    visible?.current.focus()
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      setMenuOpen(false)
      toast.success('Signed out')
      navigate('/login', { replace: true })
    } catch {
      toast.error('Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-background [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <InkNavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </InkNavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {user && (
            <div className="hidden md:block">
              <UserMenu triggerRef={avatarRef} email={user.email} onOpenAccount={openAccount} onSignOut={handleSignOut} disabled={signingOut} />
            </div>
          )}
          <MobileNav
            open={menuOpen}
            onOpenChange={setMenuOpen}
            links={links}
            user={user}
            triggerRef={menuRef}
            onOpenAccount={openAccount}
            onSignOut={handleSignOut}
            signingOut={signingOut}
          />
        </div>
      </div>
      {user && <AccountDialog user={user} open={accountOpen} onOpenChange={setAccountOpen} onCloseAutoFocus={restoreFocus} />}
    </header>
  )
}
