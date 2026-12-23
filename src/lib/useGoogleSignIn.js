import { useCallback, useState } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from '@/firebase'
import { useAuth } from '@/context/AuthContext'
import { authErrorMessage } from '@/lib/authErrors'
import { holdAuthGuard } from '@/lib/authGuard'

const GOOGLE_DENIED = "This Google account's email isn't verified. Verify it with Google, then try again."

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
      // Same check as email/password: the email must be verified.
      if (!user.emailVerified) {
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

  const clearError = useCallback(() => setError(''), [])

  return { googleBusy, error, clearError, signInWithGoogle }
}
