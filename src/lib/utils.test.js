import { describe, expect, it } from 'vitest'
import { formatDate, sheetsFor } from './utils'

describe('sheetsFor', () => {
  it('grows with the deck and stops at five sheets', () => {
    expect([1, 2, 4, 5, 14, 15, 29, 30, 500].map(sheetsFor)).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5])
  })
})

describe('formatDate', () => {
  const at = (...ymd) => ({ toDate: () => new Date(...ymd) })
  it('names the year only when it is not this one', () => {
    const now = new Date(2026, 11, 24)
    expect(formatDate(at(2026, 11, 12), now)).toBe('12 Dec')
    expect(formatDate(at(2025, 11, 12), now)).toBe('12 Dec 2025')
    expect(formatDate(null, now)).toBe('Just now')
  })
})
