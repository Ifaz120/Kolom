import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth'
import { auth } from '@/firebase'
import AuthCard from '@/components/auth/AuthCard'
import AuthSidePanel from '@/components/auth/AuthSidePanel'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'
import { useGoogleSignIn } from '@/lib/useGoogleSignIn'
import { isAcBd } from '@/lib/validators'

export default function Register() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { googleBusy, error: googleError, signInWithGoogle } = useGoogleSignIn()

  async function handleRegister({ email, password }) {
    if (!isAcBd(email)) return // defensive: AuthCard already blocks this
    setBusy(true)
    setError('')
    const release = holdAuthGuard()
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await sendEmailVerification(cred.user, { url: `${window.location.origin}/login` })
      await signOut(auth)
      navigate('/login', {
        replace: true,
        state: { notice: `We've sent a verification link to ${email}. Verify it, then sign in.` },
      })
    } catch (err) {
      setError(authErrorMessage(err))
      // If the account was created but the email failed, don't leave a half-registered session.
      if (auth.currentUser) await signOut(auth).catch(() => {})
    } finally {
      release()
      setBusy(false)
    }
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <AuthSidePanel />
      <AuthCard
        mode="register"
        onSubmit={handleRegister}
        onGoogle={signInWithGoogle}
        busy={busy}
        googleBusy={googleBusy}
        error={error || googleError}
      />
    </div>
  )
}
