// Any email address can be used. This only catches typos: the verification email proves it is real.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// A "note" is a flashcard: title = question, content = answer, deck = subject.
export const TITLE_MAX = 200
export const CONTENT_MAX = 2000
export const DECK_MAX = 40
export const DEFAULT_DECK = 'General'
export const PASSWORD_MIN = 6

export function isEmail(email) {
  if (typeof email !== 'string') return false
  return EMAIL_REGEX.test(email.trim())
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

export const EMAIL_HELP = 'Enter a full email address, for example you@gmail.com.'

// -> { email, password, confirm }, holding only the fields with a problem, in the order they appear.
export function validateAccount({ email, password, confirm }, isRegister) {
  const errors = {}
  if (!isEmail(email)) errors.email = EMAIL_HELP
  if (!password) errors.password = isRegister ? 'Choose a password.' : 'Enter your password.'
  else if (isRegister && password.length < PASSWORD_MIN) errors.password = `Use at least ${PASSWORD_MIN} characters.`
  if (isRegister && !errors.password && confirm !== password) {
    errors.confirm = confirm ? 'This does not match the password above.' : 'Type the password again.'
  }
  return errors
}
