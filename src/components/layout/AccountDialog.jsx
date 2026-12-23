import { useState } from 'react'
import { toast } from 'sonner'
import { BadgeCheck, Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

const PROVIDERS = { 'google.com': 'Google', password: 'Email and password' }

function Row({ label, children }) {
  return (
    <div className="py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 wrap-anywhere">{children}</dd>
    </div>
  )
}

export default function AccountDialog({ user, open, onOpenChange, onCloseAutoFocus }) {
  const [copied, setCopied] = useState(false)
  const providers = (user.providerData ?? []).map((p) => PROVIDERS[p.providerId]).filter(Boolean)

  async function copyUid() {
    try {
      await navigator.clipboard.writeText(user.uid)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
      toast.success('User ID copied')
    } catch {
      toast.error('Could not copy. Select the ID and copy it yourself.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogTitle className="pr-10">Your account</DialogTitle>
        <DialogDescription className="mt-1 pr-10">Only you can see this, and only you can read your cards.</DialogDescription>
        <dl className="mt-4 divide-y border-t [&>:last-child]:pb-0">
          {user.displayName && <Row label="Name">{user.displayName}</Row>}
          <Row label="Email">
            {user.email}
            <span className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-success">
              <BadgeCheck className="size-4" aria-hidden="true" /> Verified
            </span>
          </Row>
          <Row label="Signs in with">{providers.join(', ') || 'Email and password'}</Row>
          <Row label="User ID">
            <span className="flex items-center justify-between gap-3">
              <code className="min-w-0 text-sm">{user.uid}</code>
              <Button variant="outline" size="sm" className="shrink-0" onClick={copyUid} aria-label="Copy user ID">
                {copied ? <Check className="text-success" /> : <Copy />} Copy
              </Button>
            </span>
          </Row>
        </dl>
      </DialogContent>
    </Dialog>
  )
}
