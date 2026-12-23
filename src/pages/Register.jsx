import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth'
import { auth } from '@/firebase'
import AuthCard from '@/components/auth/AuthCard'
import AuthSidePanel from '@/components/auth/AuthSidePanel'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'
import { useGoogleSignIn } from '@/lib/useGoogleSignIn'
import { usePageTitle } from '@/lib/usePageTitle'
import { isEmail } from '@/lib/validators'

const EMAIL_FAILED = "Your account was created, but the verification email didn't send. Sign in here to send it again."

export default function Register() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { googleBusy, error: googleError, clearError: clearGoogleError, signInWithGoogle } = useGoogleSignIn()
  usePageTitle('Create account')

  async function handleRegister({ email, password }) {
    if (!isEmail(email)) return // defensive: AuthCard already blocks this
    setBusy(true)
    setError('')
    clearGoogleError()
    const release = holdAuthGuard()
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      // From here on the account exists, so trying to register again would only say "already in use".
      const sent = await sendEmailVerification(cred.user, { url: `${window.location.origin}/login` }).then(
        () => true,
        () => false,
      )
      await signOut(auth)
      navigate('/login', {
        replace: true,
        state: sent ? { notice: `We've sent a verification link to ${email}. Verify it, then sign in.` } : { error: EMAIL_FAILED },
      })
    } catch (err) {
      setError(authErrorMessage(err))
      // Never leave a half-registered session open.
      if (auth.currentUser) await signOut(auth).catch(() => {})
    } finally {
      release()
      setBusy(false)
    }
  }

  function handleGoogle() {
    setError('')
    return signInWithGoogle()
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <AuthSidePanel />
      <AuthCard
        mode="register"
        onSubmit={handleRegister}
        onGoogle={handleGoogle}
        busy={busy}
        googleBusy={googleBusy}
        error={error || googleError}
      />
    </div>
  )
}
