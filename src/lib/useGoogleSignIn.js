import { useState } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '@/firebase'
import { useAuth } from '@/context/AuthContext'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'
import { isAcBd } from '@/lib/validators'

const GOOGLE_DENIED = 'Only verified institutional (.ac.bd) Google accounts can use Kolom.'

export function useGoogleSignIn() {
  const { refresh } = useAuth()
  const [googleBusy, setGoogleBusy] = useState(false)
  const [error, setError] = useState('')

  async function signInWithGoogle() {
    setGoogleBusy(true)
    setError('')
    const release = holdAuthGuard()
    try {
      const { user } = await signInWithPopup(auth, googleProvider)
      // Same checks as email/password: institutional domain AND verified email.
      if (!isAcBd(user.email) || !user.emailVerified) {
        await signOut(auth)
        setError(GOOGLE_DENIED)
        return
      }
      await user.getIdToken(true)
      refresh() // PublicOnlyRoute then redirects to the dashboard (or the page they came from)
    } catch (err) {
      setError(authErrorMessage(err))
      if (auth.currentUser) await signOut(auth).catch(() => {})
    } finally {
      release()
      setGoogleBusy(false)
    }
  }

  return { googleBusy, error, signInWithGoogle }
}
