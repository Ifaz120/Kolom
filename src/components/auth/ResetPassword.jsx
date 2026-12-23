import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import Field from '@/components/auth/Field'
import { Button } from '@/components/ui/button'
import { focusIfLost } from '@/lib/focus'
import { EMAIL_HELP, isEmail } from '@/lib/validators'

// Forgot password, inside the sign-in card. The answer is the same whether or not an account exists.
export default function ResetPassword({ email, onEmailChange, onReset, onBack, busy, alert }) {
  const [problem, setProblem] = useState('')
  const [sentTo, setSentTo] = useState('')
  const headingRef = useRef(null)
  const emailRef = useRef(null)

  // The control that brought us here is gone, so start from the top of the new view.
  useEffect(() => headingRef.current.focus({ preventScroll: true }), [sentTo])

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    if (!isEmail(email)) {
      setProblem(EMAIL_HELP)
      emailRef.current.focus()
      return
    }
    const address = email.trim().toLowerCase()
    if (await onReset(address)) setSentTo(address)
    else focusIfLost(emailRef.current)
  }

  return (
    <div className="space-y-5">
      <header>
        {sentTo && <MailCheck className="mb-3 size-8 text-success" aria-hidden="true" />}
        <h1 ref={headingRef} tabIndex={-1} className="text-h2 font-semibold outline-none">
          {sentTo ? 'Check your inbox' : 'Reset your password'}
        </h1>
        <p className="mt-1.5 text-muted-foreground wrap-anywhere">
          {sentTo ? (
            <>
              If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, a reset link is on its way. It can take a
              minute, and it may land in spam.
            </>
          ) : (
            "Enter your email and we'll send a link to choose a new password."
          )}
        </p>
      </header>

      {alert}

      {sentTo ? (
        <Button type="button" size="lg" className="w-full" onClick={onBack}>
          Back to sign in
        </Button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field
            ref={emailRef}
            id="reset-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setProblem('')
              onEmailChange(e.target.value)
            }}
            error={problem}
            readOnly={busy}
          />
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Send reset link
          </Button>
        </form>
      )}

      <Button type="button" variant="ghost" className="w-full" onClick={sentTo ? () => setSentTo('') : onBack} disabled={busy}>
        {sentTo ? 'Use a different email' : <><ArrowLeft /> Back to sign in</>}
      </Button>
    </div>
  )
}
