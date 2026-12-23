import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { toast } from 'sonner'
import { auth } from '@/firebase'
import { useAuth } from '@/context/AuthContext'
import AuthCard from '@/components/auth/AuthCard'
import AuthLayout from '@/components/auth/AuthLayout'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'
import { useGoogleSignIn } from '@/lib/useGoogleSignIn'
import { usePageTitle } from '@/lib/usePageTitle'
import { isEmail } from '@/lib/validators'

export default function Login() {
  const location = useLocation()
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(location.state?.error ?? '')
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [unverified, setUnverified] = useState(false)
  const releaseRef = useRef(null) // guard held while an unverified user is still signed in
  const { googleBusy, error: googleError, clearError: clearGoogleError, signInWithGoogle } = useGoogleSignIn()
  usePageTitle('Sign in')

  // The message from Register has been read into state. Drop it from the history entry, or it
  // comes back on every refresh. `from` stays: it decides where to go after signing in.
  useEffect(() => {
    if (!location.state?.notice && !location.state?.error) return
    const { from } = location.state
    navigate(location.pathname, { replace: true, state: from ? { from } : null })
  }, [location, navigate])

  function endUnverifiedSession() {
    releaseRef.current?.()
    releaseRef.current = null
    setUnverified(false)
  }

  // If the user leaves the page while an unverified session is open, close it.
  useEffect(() => {
    return () => {
      if (releaseRef.current) {
        releaseRef.current()
        releaseRef.current = null
        if (auth.currentUser && !auth.currentUser.emailVerified) signOut(auth).catch(() => {})
      }
    }
  }, [])

  async function handleLogin({ email, password }) {
    if (!isEmail(email)) return
    setBusy(true)
    setError('')
    clearGoogleError()
    setNotice('')
    if (auth.currentUser) await signOut(auth).catch(() => {})
    endUnverifiedSession()
    const release = holdAuthGuard()
    let keepGuard = false
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password)
      await user.reload()

      if (!user.emailVerified) {
        // Stay signed in just long enough to offer "Resend verification email".
        releaseRef.current = release
        keepGuard = true
        setUnverified(true)
        return
      }
      await user.getIdToken(true) // make sure the email_verified claim is fresh for Firestore rules
      refresh() // PublicOnlyRoute redirects to `from` or /dashboard
    } catch (err) {
      setError(authErrorMessage(err))
      return false
    } finally {
      if (!keepGuard) release()
      setBusy(false)
    }
  }

  // Resolves to true when the neutral message may be shown. An unknown address counts as sent:
  // saying otherwise would tell anyone who asks which emails have an account.
  async function handleReset(email) {
    setBusy(true)
    setError('')
    clearGoogleError()
    try {
      await sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/login` })
      return true
    } catch (err) {
      if (err?.code === 'auth/user-not-found') return true
      setError(authErrorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  function clearMessages() {
    setError('')
    clearGoogleError()
    setNotice('')
  }

  function handleGoogle() {
    setError('')
    setNotice('')
    return signInWithGoogle()
  }

  async function handleResend() {
    const user = auth.currentUser
    if (!user) {
      endUnverifiedSession()
      return
    }
    setBusy(true)
    setError('')
    try {
      await sendEmailVerification(user, { url: `${window.location.origin}/login` })
      await signOut(auth)
      endUnverifiedSession()
      setNotice(`We've sent a new verification link to ${user.email}. Verify it, then sign in.`)
      toast.success('Verification email sent.')
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout quote="Revise a little every day and the night before gets quiet.">
      <AuthCard
        mode="login"
        onSubmit={handleLogin}
        onGoogle={handleGoogle}
        busy={busy}
        googleBusy={googleBusy}
        error={error || googleError}
        notice={notice}
        unverified={unverified}
        onResend={handleResend}
        onReset={handleReset}
        onSwitch={clearMessages}
      />
    </AuthLayout>
  )
}
