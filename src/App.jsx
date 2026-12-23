import { lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import PrivateRoute from '@/components/routes/PrivateRoute'
import PublicOnlyRoute from '@/components/routes/PublicOnlyRoute'
import { whenIdle } from '@/lib/whenIdle'
import Home from '@/pages/Home'

const load = {
  Login: () => import('@/pages/Login'),
  Register: () => import('@/pages/Register'),
  Dashboard: () => import('@/pages/Dashboard'),
  Notes: () => import('@/pages/Notes'),
  NotFound: () => import('@/pages/NotFound'),
}
const Login = lazy(load.Login)
const Register = lazy(load.Register)
const Dashboard = lazy(load.Dashboard)
const Notes = lazy(load.Notes)
const NotFound = lazy(load.NotFound)

export default function App() {
  // Fetch the other pages once the first one is up, so moving between them is instant and still
  // works if the connection drops. A failure here is harmless: opening the page tries again.
  useEffect(() => whenIdle(() => Object.values(load).forEach((page) => page().catch(() => {}))), [])

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notes" element={<Notes />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
