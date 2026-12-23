import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Eye, EyeOff, Loader2, MailWarning } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import { PASSWORD_MIN, isEmail } from '@/lib/validators'

const EMAIL_HELP = 'Enter a full email address, for example you@gmail.com.'

export default function AuthCard({
  mode, // "login" | "register"
  onSubmit,
  onGoogle,
  busy = false,
  googleBusy = false,
  error = '',
  notice = '',
  unverified = false,
  onResend,
}) {
  const isRegister = mode === 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldError, setFieldError] = useState('')
  const [emailTouched, setEmailTouched] = useState(false)

  const emailInvalid = email.trim() !== '' && !isEmail(email)
  const showEmailError = emailInvalid && emailTouched
  const anyBusy = busy || googleBusy

  function handleSubmit(e) {
    e.preventDefault()
    // Validate everything locally BEFORE any Firebase call.
    if (!isEmail(email)) {
      setEmailTouched(true)
      setFieldError(EMAIL_HELP)
      return
    }
    if (password.length < PASSWORD_MIN) {
      setFieldError(`Password must be at least ${PASSWORD_MIN} characters.`)
      return
    }
    if (isRegister && password !== confirm) {
      setFieldError('Passwords do not match.')
      return
    }
    setFieldError('')
    onSubmit({ email: email.trim().toLowerCase(), password })
  }

  function handleGoogle() {
    setFieldError('') // only the newest problem is shown
    onGoogle()
  }

  const shownError = fieldError || error

  return (
    <Card className="mx-auto w-full max-w-md gap-5">
      <CardHeader>
        <CardTitle className="font-display text-3xl font-semibold leading-tight">
          {isRegister ? 'Start your desk' : 'Welcome back'}
        </CardTitle>
        <CardDescription className="text-base">
          {isRegister ? 'Register with any email address.' : 'Sign in to open your cards.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div aria-live="polite" className="space-y-3 empty:hidden">
          {notice && (
            <Alert role="status">
              <CheckCircle2 className="text-success" />
              <AlertDescription className="text-foreground">{notice}</AlertDescription>
            </Alert>
          )}
          {shownError && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{shownError}</AlertDescription>
            </Alert>
          )}
          {unverified && (
            <Alert role="alert" className="border-warning-foreground/30 bg-warning text-warning-foreground">
              <MailWarning />
              <AlertTitle>Email not verified</AlertTitle>
              <AlertDescription className="text-warning-foreground/90">
                <p>Open the verification link we emailed you, then sign in again.</p>
                <Button type="button" size="sm" variant="outline" className="mt-2" onClick={onResend} disabled={anyBusy}>
                  {busy && <Loader2 className="animate-spin" />} Resend verification email
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={showEmailError}
              aria-describedby={showEmailError || isRegister ? 'email-help' : undefined}
              placeholder="you@example.com"
              disabled={anyBusy}
            />
            {(showEmailError || isRegister) && (
              <p id="email-help" className={`text-sm ${showEmailError ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>
                {showEmailError ? EMAIL_HELP : "We'll send a verification link to this address."}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-11"
                disabled={anyBusy}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {isRegister && <p className="text-sm text-muted-foreground">At least {PASSWORD_MIN} characters.</p>}
          </div>

          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                disabled={anyBusy}
              />
            </div>
          )}

          <Button type="submit" size="lg" className="w-full text-sm" disabled={anyBusy}>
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

        <p className="text-center text-sm text-muted-foreground">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to Kolom?{' '}
              <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </CardContent>
    </Card>
  )
}
