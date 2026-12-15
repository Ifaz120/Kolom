import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import FullPageLoader from '@/components/common/FullPageLoader'

export default function PrivateRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  // Never redirect until Firebase has restored the session, otherwise a refresh would
  // wrongly bounce a signed-in user to /login.
  if (loading) return <FullPageLoader label="Checking your session…" />

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />

  return <Outlet />
}
