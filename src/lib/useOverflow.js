import { useCallback, useEffect, useState } from 'react'

// Measures whether an element's text is really cut off, instead of guessing from its length.
// overflows: there is more than fits. atEnd: it is scrolled to the bottom.
export function useOverflow(ref, content) {
  const [state, setState] = useState({ overflows: false, atEnd: true })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const overflows = el.scrollHeight > el.clientHeight + 1
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
    setState((s) => (s.overflows === overflows && s.atEnd === atEnd ? s : { overflows, atEnd }))
  }, [ref])

  useEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(ref.current)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [ref, measure, content])

  return { ...state, measure }
}
