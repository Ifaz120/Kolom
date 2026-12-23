import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { TornPageIllustration } from '@/components/common/Illustrations'
import { useAuth } from '@/context/AuthContext'
import { usePageTitle } from '@/lib/usePageTitle'

export default function NotFound() {
  const { user } = useAuth()
  usePageTitle('Page not found')
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
      <TornPageIllustration className="w-64 text-primary/70" />
      <h1 className="mt-6 text-4xl font-semibold">This page was never written.</h1>
      <p className="mt-3 text-muted-foreground">The link may be mistyped, or the page has moved. Error 404.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="text-sm">
          <Link to="/">Go to Home</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="text-sm">
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
      {!user && <p className="mt-3 text-sm text-muted-foreground">The dashboard asks you to sign in first.</p>}
    </div>
  )
}
