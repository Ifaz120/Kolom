import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Loader2, MailWarning } from 'lucide-react'
import Field, { PasswordField } from '@/components/auth/Field'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import ResetPassword from '@/components/auth/ResetPassword'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { focusIfLost } from '@/lib/focus'
import { EMAIL_HELP, PASSWORD_MIN, isEmail, validateAccount } from '@/lib/validators'

const linkClass = 'hit-area font-medium text-primary underline-offset-4 hover:underline'

export default function AuthCard({
  mode, // "login" | "register"
  onSubmit, // resolves to false when it failed
  onGoogle,
  busy = false,
  googleBusy = false,
  error = '',
  notice = '',
  unverified = false,
  onResend,
  onReset, // login only
  onSwitch, // login only: moving between signing in and resetting clears old messages
}) {
  const isRegister = mode === 'register'
  const [values, setValues] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [resetting, setResetting] = useState(false)
  const refs = { email: useRef(null), password: useRef(null), confirm: useRef(null) }
  const forgotRef = useRef(null)
  const resendRef = useRef(null)
  const anyBusy = busy || googleBusy

  useEffect(() => {
    if (unverified) focusIfLost(resendRef.current)
  }, [unverified])

  function change(name, value) {
    setValues((v) => ({ ...v, [name]: value }))
    // A new password can also settle the "does not match" below it.
    setErrors((e) => ({ ...e, [name]: '', ...(name === 'password' && { confirm: '' }) }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (anyBusy) return
    // Validate everything locally BEFORE any Firebase call.
    const found = validateAccount(values, isRegister)
    setErrors(found)
    const [first] = Object.keys(found)
    if (first) {
      refs[first].current.focus()
      return
    }
    const ok = await onSubmit({ email: values.email.trim().toLowerCase(), password: values.password })
    if (ok === false) focusIfLost(refs.password.current)
  }

  function handleGoogle() {
    setErrors({}) // only the newest problem is shown
    onGoogle()
  }

  function switchTo(reset) {
    setErrors({})
    onSwitch()
    setResetting(reset)
    if (!reset) requestAnimationFrame(() => forgotRef.current?.focus({ preventScroll: true }))
  }

  const field = (name) => ({
    ref: refs[name],
    id: name,
    value: values[name],
    onChange: (e) => change(name, e.target.value),
    error: errors[name],
    readOnly: anyBusy,
  })

  const problem = error && (
    <Alert variant="destructive" role="alert">
      <AlertDescription>{error}</AlertDescription>
    </Alert>
  )

  if (resetting) {
    return (
      <div className="surface mx-auto w-full max-w-md p-5 sm:p-8">
        <ResetPassword
          email={values.email}
          onEmailChange={(email) => change('email', email)}
          onReset={onReset}
          onBack={() => switchTo(false)}
          busy={busy}
          alert={problem}
        />
      </div>
    )
  }

  return (
    <div className="surface mx-auto w-full max-w-md space-y-5 p-5 sm:p-8">
      <header>
        <h1 className="text-h2 font-semibold">{isRegister ? 'Start your desk' : 'Welcome back'}</h1>
        <p className="mt-1.5 text-muted-foreground">
          {isRegister ? 'Register with any email address.' : 'Sign in to open your cards.'}
        </p>
      </header>

      <div aria-live="polite" className="space-y-3 empty:hidden">
        {notice && (
          <Alert role="status">
            <CheckCircle2 className="text-success" />
            <AlertDescription className="text-foreground wrap-anywhere">{notice}</AlertDescription>
          </Alert>
        )}
        {problem}
        {unverified && (
          <Alert role="alert" className="border-warning-foreground/30 bg-warning text-warning-foreground">
            <MailWarning />
            <AlertTitle>Email not verified</AlertTitle>
            <AlertDescription className="text-warning-foreground/90">
              <p>Open the verification link we emailed you, then sign in again.</p>
              <Button ref={resendRef} type="button" size="sm" variant="outline" className="mt-2" onClick={onResend} disabled={anyBusy}>
                {busy && <Loader2 className="animate-spin" />} Resend verification email
              </Button>
            </AlertDescription>
          </Alert>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          {...field('email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          hint={isRegister && "We'll send a verification link to this address."}
          onBlur={(e) => {
            // Not on the way to a button: the new line would move it from under the pointer.
            if (e.relatedTarget?.matches('button, a')) return
            if (values.email.trim() && !isEmail(values.email)) setErrors((e) => ({ ...e, email: EMAIL_HELP }))
          }}
        />
        <PasswordField
          {...field('password')}
          label="Password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          hint={isRegister && `At least ${PASSWORD_MIN} characters`}
          met={values.password.length >= PASSWORD_MIN}
        />
        {isRegister && (
          <PasswordField
            {...field('confirm')}
            label="Confirm password"
            autoComplete="new-password"
            hint={values.confirm && values.confirm === values.password && 'Passwords match'}
            met
          />
        )}
        {!isRegister && (
          <p className="text-sm">
            <button ref={forgotRef} type="button" onClick={() => switchTo(true)} disabled={anyBusy} className={linkClass}>
              Forgot password?
            </button>
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={anyBusy}>
          {busy && !unverified && <Loader2 className="animate-spin" />}
          {isRegister ? 'Create account' : 'Sign in'}
        </Button>
      </form>

      <div className="flex items-center gap-3" aria-hidden="true">
        <Separator className="flex-1" />
        <span className="text-sm text-muted-foreground">or</span>
        <Separator className="flex-1" />
      </div>

      <GoogleSignInButton onClick={handleGoogle} busy={googleBusy} disabled={busy} />

      <p className="text-center text-muted-foreground">
        {isRegister ? 'Already have an account? ' : 'New to Kolom? '}
        <Link to={isRegister ? '/login' : '/register'} className={linkClass}>
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
