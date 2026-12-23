import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { DEFAULT_DECK } from '@/lib/validators'

// Custom names from the @theme block in index.css. Without this, tailwind-merge takes `text-h1` for a
// colour and drops it next to a real one.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ['display', 'h1', 'h2', 'h3'], shadow: ['paper', 'lift', 'float'], radius: ['paper'] },
  },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const thisYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const otherYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// "12 Dec", or "12 Dec 2025" for another year. A pending server timestamp (null) reads as "Just now".
export function formatDate(createdAt, now = new Date()) {
  if (!createdAt?.toDate) return 'Just now'
  const date = createdAt.toDate()
  return (date.getFullYear() === now.getFullYear() ? thisYear : otherYear).format(date)
}

// A just-written document can briefly have a null (pending) server timestamp: treat it as "now".
export function createdMillis(card) {
  return card.createdAt?.toMillis?.() ?? Date.now()
}

export function deckOf(card) {
  return card.deck?.trim() || DEFAULT_DECK // notes written before decks existed
}

// -> [{ name, cards }] sorted by name
export function groupByDeck(cards) {
  const map = new Map()
  for (const card of cards) {
    const name = deckOf(card)
    if (!map.has(name)) map.set(name, [])
    map.get(name).push(card)
  }
  return [...map.entries()]
    .map(([name, list]) => ({ name, cards: list }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

// How many sheets a pile of cards is drawn with: enough to tell a thin deck from a thick one.
export function sheetsFor(count) {
  return 1 + [2, 5, 15, 30].filter((step) => count >= step).length
}

// Fisher–Yates; returns a new array.
export function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return 'Good evening'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

// What to call someone: their display name, or a name read from their email. Returns '' when the
// email is a student ID (c253091) or has no clear name in it, so the greeting can do without one.
export function nameOf({ displayName, email } = {}) {
  if (displayName?.trim()) return displayName.trim()
  const local = (email ?? '').split('@')[0].split('+')[0]
  if (/^\p{L}{0,4}[-_.]?\d{4,}/u.test(local)) return ''
  const name = local
    .split(/[._-]/)
    .map((part) => part.replace(/\d+$/, ''))
    .find((part) => /^\p{L}{3,}$/u.test(part)) // skips initials and "md"
  return name ? name[0].toUpperCase() + name.slice(1) : ''
}

// Smooth scrolling is motion too: jump instead when the student asked for less of it.
export function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
