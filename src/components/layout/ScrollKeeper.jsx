import { useLayoutEffect, useRef } from 'react'

const GIVE_UP_MS = 4000
const positions = new Map() // history entry -> scroll position, for this visit only
let firstPage = true

// Rendered inside each page: a new page starts at the top, and Back or Forward returns to where
// you were. Changing only the query (?tab, ?deck) keeps the page mounted, so nothing jumps.
// (React Router's <ScrollRestoration> needs a data router, and this app uses <BrowserRouter>.)
export default function ScrollKeeper({ entry, isBack }) {
  const current = useRef(entry)
  const restoring = useRef(false)

  useLayoutEffect(() => {
    const target = isBack ? (positions.get(current.current) ?? 0) : 0
    const initial = firstPage
    firstPage = false
    window.history.scrollRestoration = 'manual'
    if (!initial) window.scrollTo(0, target)

    const save = () => {
      if (!restoring.current) positions.set(current.current, window.scrollY)
    }
    // After a refresh the browser restores the position itself.
    const handBack = () => {
      window.history.scrollRestoration = 'auto'
    }
    window.addEventListener('scroll', save, { passive: true })
    window.addEventListener('pagehide', handBack)

    // Cards load after the page opens, so keep trying until it is tall enough, unless the
    // student starts scrolling first.
    let stop = () => {}
    if (!initial && window.scrollY < target) {
      restoring.current = true
      const observer = new ResizeObserver(() => {
        window.scrollTo(0, target)
        if (window.scrollY >= target - 1) stop()
      })
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
      const timer = setTimeout(() => stop(), GIVE_UP_MS)
      stop = () => {
        restoring.current = false
        observer.disconnect()
        clearTimeout(timer)
        inputs.forEach((name) => window.removeEventListener(name, stop))
      }
      inputs.forEach((name) => window.addEventListener(name, stop, { passive: true }))
      observer.observe(document.body)
    }

    return () => {
      stop()
      window.removeEventListener('scroll', save)
      window.removeEventListener('pagehide', handBack)
    }
    // Only when a page opens. The effect below follows query changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useLayoutEffect(() => {
    if (current.current === entry) return
    current.current = entry
    positions.set(entry, window.scrollY)
  }, [entry])

  return null
}
