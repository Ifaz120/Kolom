import { Component } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TornPageIllustration } from '@/components/common/Illustrations'

// The browser's own messages when a page's code can't be fetched: offline, or a new version was
// just released and the old file is gone.
const DOWNLOAD_FAILED = /dynamically imported module|importing a module script|module script failed|preload/i

// Catches errors while drawing a page, which would otherwise leave a blank screen.
// Must be a class: React has no hook for this. React logs the error itself.
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const download = DOWNLOAD_FAILED.test(error?.message ?? '')
    return (
      <div role="alert" className="mx-auto flex max-w-md flex-col items-center px-4 py-10 text-center">
        <TornPageIllustration className="w-52 text-primary/70" />
        <h1 className="mt-6 text-h2 font-semibold">{download ? 'This page did not load' : 'Something broke on this page'}</h1>
        <p className="mt-3 text-muted-foreground">
          {download
            ? 'Check your connection, then reload to try again.'
            : 'Reload to carry on. Cards you already saved are safe, but anything you were still writing is not.'}
        </p>
        {/* A full reload, because a failed download stays failed until the page starts over. */}
        <Button type="button" size="lg" className="mt-7" onClick={() => window.location.reload()}>
          <RefreshCw /> Reload page
        </Button>
      </div>
    )
  }
}
