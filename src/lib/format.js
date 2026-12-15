const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
const dateOnly = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

export function formatNoteDate(createdAt, { withTime = true } = {}) {
  if (!createdAt?.toDate) return 'Just now' // pending server timestamp
  return (withTime ? dateTime : dateOnly).format(createdAt.toDate())
}
