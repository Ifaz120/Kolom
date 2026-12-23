import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { usePageTitle } from '@/lib/usePageTitle'

// Where the sheet is torn: [across in %, down in px]. Both halves are cut along the same line.
const DEPTH = 26
const TEAR = [[0, 9], [5, 14], [9, 6], [16, 12], [21, 4], [29, 15], [34, 10], [41, 19], [47, 13], [55, 22], [60, 15], [68, 24], [74, 17], [81, 25], [88, 16], [94, 21], [100, 12]]
const points = (toY) => TEAR.map(([x, y]) => `${x}% ${toY(y)}`).join(', ')
const ABOVE = `polygon(100% 0, 0 0, ${points((y) => `calc(100% - ${DEPTH - y}px)`)})`
const BELOW = `polygon(100% 100%, 0 100%, ${points((y) => `${y}px`)})`

export default function NotFound() {
  const { user } = useAuth()
  usePageTitle('Page not found')
  return (
    <div className="mx-auto max-w-2xl">
      {/* A clipped box loses its own shadow, so the wrapper around each half casts it. */}
      <div className="[--line:2.75rem] [--margin-x:2.25rem] sm:[--line:3.5rem] sm:[--margin-x:4.5rem] sm:[--pad:1.5rem]">
        <div className="torn-shadow relative z-10 -rotate-1">
          <div className="index-card" style={{ clipPath: ABOVE }}>
            <p className="index-card--pad pt-5 pr-5 pb-2 text-muted-foreground">Error 404</p>
            <div className="ruled index-card--pad min-h-[13rem] pr-5 [--ruled-top:0.25rem] sm:min-h-[16rem]">
              <h1 className="text-[2rem] leading-(--line) font-semibold sm:text-[2.75rem]">This page was never written.</h1>
              {/* Small text on wide lines: moved down so it still sits on them. */}
              <p className="relative top-1.5 leading-(--line) text-muted-foreground sm:top-2.5 sm:text-lg">The link may be mistyped, or the page has moved.</p>
            </div>
          </div>
        </div>
        <div className="torn-shadow translate-x-2 rotate-2 sm:translate-x-5" aria-hidden="true">
          <div className="index-card" style={{ clipPath: BELOW }}>
            <div className="ruled h-28 [--ruled-top:0rem]" />
          </div>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link to={user ? '/dashboard' : '/'}>{user ? 'Go to Dashboard' : 'Go to Home'}</Link>
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link to={user ? '/' : '/login'}>{user ? 'Go to Home' : 'Sign in'}</Link>
        </Button>
      </div>
    </div>
  )
}
