import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { sendEmailVerification, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { toast } from 'sonner'
import { auth } from '@/firebase'
import { useAuth } from '@/context/AuthContext'
import AuthCard from '@/components/auth/AuthCard'
import AuthSidePanel from '@/components/auth/AuthSidePanel'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'
import { useGoogleSignIn } from '@/lib/useGoogleSignIn'
import { isAcBd } from '@/lib/validators'

export default function Login() {
  const location = useLocation()
  const { refresh } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [unverified, setUnverified] = useState(false)
  const releaseRef = useRef(null) // guard held while an unverified user is still signed in
  const { googleBusy, error: googleError, signInWithGoogle } = useGoogleSignIn()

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
    if (!isAcBd(email)) return
    setBusy(true)
    setError('')
    setNotice('')
    if (auth.currentUser) await signOut(auth).catch(() => {})
    endUnverifiedSession()
    const release = holdAuthGuard()
    let keepGuard = false
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password)
      await user.reload()

      if (!isAcBd(user.email)) {
        await signOut(auth)
        setError('Only institutional (.ac.bd) accounts are allowed.')
        return
      }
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
    } finally {
      if (!keepGuard) release()
      setBusy(false)
    }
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
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <AuthSidePanel />
      <AuthCard
        mode="login"
        onSubmit={handleLogin}
        onGoogle={signInWithGoogle}
        busy={busy}
        googleBusy={googleBusy}
        error={error || googleError}
        notice={notice}
        unverified={unverified}
        onResend={handleResend}
      />
    </div>
  )
}
