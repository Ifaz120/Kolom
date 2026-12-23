import { useEffect, useRef } from 'react'

// Makes the browser's Back (or the back swipe on a phone) ask first, instead of throwing the study
// session away. While the component is mounted there is one extra history entry for the same page.
// Back uses it up and calls `onBack`, which returns true to stay.
// (React Router's own blocker needs a data router, and this app uses <BrowserRouter>.)
export function useBackGuard(onBack) {
  const latest = useRef(onBack)
  const mounted = useRef(false)

  useEffect(() => {
    latest.current = onBack
  })

  useEffect(() => {
    mounted.current = true
    const page = window.location.href
    const guarded = () => Boolean(window.history.state?.guard)
    const hold = () => {
      // Same router state, so React Router sees the same location.
      if (!guarded()) window.history.pushState({ ...window.history.state, guard: true }, '')
    }
    const onPop = () => {
      if (window.location.href === page && !guarded() && latest.current()) hold()
    }
    hold()
    window.addEventListener('popstate', onPop)
    return () => {
      mounted.current = false
      window.removeEventListener('popstate', onPop)
      // Take the extra entry away again, unless a navigation has already replaced it. Later, because
      // StrictMode unmounts and mounts again straight away.
      setTimeout(() => {
        if (!mounted.current && guarded()) window.history.back()
      })
    }
  }, [])
}
