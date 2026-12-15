import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'

export default function NotFound() {
  const { user } = useAuth()
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-6xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">The page you are looking for doesn’t exist or has moved.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button asChild>
          <Link to="/">Back to Home</Link>
        </Button>
        {user && (
          <Button asChild variant="outline">
            <Link to="/dashboard">Go to Dashboard</Link>
          </Button>
        )}
      </div>
    </div>
  )
}
