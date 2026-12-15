// Institutional email: ac.bd or any subdomain of ac.bd (e.g. iiuc.ac.bd, ugrad.iiuc.ac.bd).
const AC_BD_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/

export const domainHelp =
  'Use your institutional email ending in .ac.bd (for example student@iiuc.ac.bd).'

// A "note" is a flashcard: title = question, content = answer, deck = subject.
export const TITLE_MAX = 200
export const CONTENT_MAX = 2000
export const DECK_MAX = 40
export const DEFAULT_DECK = 'General'
export const PASSWORD_MIN = 6

export function isAcBd(email) {
  if (typeof email !== 'string') return false
  return AC_BD_REGEX.test(email.trim().toLowerCase())
}

export function validateCard({ title, content, deck }) {
  const t = (title ?? '').trim()
  const c = (content ?? '').trim()
  const d = (deck ?? '').trim()
  if (!t) return 'Write a question for the front of the card.'
  if (t.length > TITLE_MAX) return `The question must be ${TITLE_MAX} characters or fewer.`
  if (!c) return 'Write an answer for the back of the card.'
  if (c.length > CONTENT_MAX) return `The answer must be ${CONTENT_MAX} characters or fewer.`
  if (!d) return 'Choose a deck for this card.'
  if (d.length > DECK_MAX) return `The deck name must be ${DECK_MAX} characters or fewer.`
  return ''
}
