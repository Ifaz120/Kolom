import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import FullPageLoader from '@/components/common/FullPageLoader'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader label="Checking your session…" />

  if (user) {
    const from = location.state?.from
    const target = from?.pathname ? `${from.pathname}${from.search ?? ''}` : '/dashboard'
    return <Navigate to={target} replace />
  }

  return <Outlet />
}
