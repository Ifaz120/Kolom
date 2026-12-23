// After a control disappears (Show answer, Got it, Start session) the browser drops keyboard
// focus to the page body. Put it somewhere sensible, but never take it from another control.
export function focusIfLost(target, container = target) {
  const active = document.activeElement
  // An inert element (a card on its way out) no longer takes keys, so its focus counts as lost.
  const lost = !active || active === document.body || active.closest('[inert]')
  if (lost || container?.contains(active)) target?.focus({ preventScroll: true })
}
