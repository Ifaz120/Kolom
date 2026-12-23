import { createContext, useContext, useLayoutEffect } from 'react'

// Lets a page ask AppLayout to put the navbar, the footer and the page margins away.
const FocusModeContext = createContext(() => {})
export const FocusModeProvider = FocusModeContext.Provider

export function useFocusMode(on) {
  const setFocusMode = useContext(FocusModeContext)
  useLayoutEffect(() => {
    setFocusMode(on)
    return () => setFocusMode(false)
  }, [setFocusMode, on])
}
