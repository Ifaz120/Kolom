// Runs work once the browser has nothing better to do. Safari has no requestIdleCallback.
// Returns a function that cancels it.
export function whenIdle(work) {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(work, { timeout: 4000 })
    return () => window.cancelIdleCallback(id)
  }
  const id = setTimeout(work, 1500)
  return () => clearTimeout(id)
}
