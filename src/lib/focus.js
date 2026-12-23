// After a control disappears (Show answer, Got it, Start session) the browser drops keyboard
// focus to the page body. Put it somewhere sensible, but never take it from another control.
export function focusIfLost(target, container = target) {
  const active = document.activeElement
  if (!active || active === document.body || container?.contains(active)) target?.focus({ preventScroll: true })
}
