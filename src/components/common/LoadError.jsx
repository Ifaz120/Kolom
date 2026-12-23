import { useState } from 'react'
import { CloudOff, Loader2, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

// Loading failed. `stale` is the quiet version for when older cards are still on screen.
export default function LoadError({ message, onRetry, stale = false }) {
  const [retrying, setRetrying] = useState(false)

  async function handleRetry() {
    setRetrying(true)
    await onRetry()
    setRetrying(false)
  }

  const button = (
    <Button type="button" variant={stale ? 'outline' : 'default'} size={stale ? 'sm' : 'lg'} onClick={handleRetry} disabled={retrying}>
      {retrying ? <Loader2 className="animate-spin" /> : <RefreshCw />} Try again
    </Button>
  )

  if (stale) {
    return (
      <Alert role="alert">
        <AlertDescription className="flex flex-col items-start gap-3 text-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Your latest changes may not be showing. {message}</span>
          {button}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border bg-card px-6 py-12 text-center">
      <CloudOff className="mb-4 size-10 text-muted-foreground" aria-hidden="true" />
      <h2 className="text-xl font-semibold">Your cards didn&apos;t load</h2>
      <p className="mt-1 mb-5 max-w-sm text-muted-foreground">{message}</p>
      {button}
    </div>
  )
}
