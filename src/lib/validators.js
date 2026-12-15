// Institutional email: ac.bd or any subdomain of ac.bd (e.g. iiuc.ac.bd, ugrad.iiuc.ac.bd).
const AC_BD_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/

export const domainHelp =
  'Use your institutional email ending in .ac.bd (for example student@iiuc.ac.bd).'

export const TITLE_MAX = 100
export const CONTENT_MAX = 5000
export const PASSWORD_MIN = 6

export function isAcBd(email) {
  if (typeof email !== 'string') return false
  return AC_BD_REGEX.test(email.trim().toLowerCase())
}

export function validateNote({ title, content }) {
  const t = (title ?? '').trim()
  const c = (content ?? '').trim()
  if (!t) return 'Title is required.'
  if (t.length > TITLE_MAX) return `Title must be ${TITLE_MAX} characters or fewer.`
  if (!c) return 'Content is required.'
  if (c.length > CONTENT_MAX) return `Content must be ${CONTENT_MAX} characters or fewer.`
  return ''
}
