import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { auth } from '@/firebase'
import { isAcBd } from '@/lib/validators'
import { isAuthGuardActive } from '@/lib/authGuard'

const AuthContext = createContext(null)

function isValidUser(u) {
  return Boolean(u && u.emailVerified && isAcBd(u.email))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (isValidUser(firebaseUser)) {
        setUser(firebaseUser)
      } else {
        setUser(null)
        // Unverified / non-institutional accounts are never kept signed in, except while a
        // login or register flow is still handling them (it signs out by itself).
        if (firebaseUser && !isAuthGuardActive()) {
          try {
            await firebaseSignOut(auth)
          } catch {
            // ignore: user state is already null
          }
        }
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  // Re-evaluate auth.currentUser after a flow reloaded it (e.g. emailVerified changed).
  const refresh = useCallback(() => {
    const current = auth.currentUser
    setUser(isValidUser(current) ? current : null)
  }, [])

  const signOut = useCallback(() => firebaseSignOut(auth), [])

  const value = useMemo(() => ({ user, loading, signOut, refresh }), [user, loading, signOut, refresh])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
