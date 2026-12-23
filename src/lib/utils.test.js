import { describe, expect, it } from 'vitest'
import { formatDate, nameOf, sheetsFor } from './utils'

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

describe('nameOf', () => {
  it('prefers the display name', () => {
    expect(nameOf({ displayName: ' Nadia Rahman ', email: 'c253091@ugrad.iiuc.ac.bd' })).toBe('Nadia Rahman')
  })
  it.each([
    ['karim@gmail.com', 'Karim'],
    ['karim.uddin+kolom@gmail.com', 'Karim'],
    ['md.karim@gmail.com', 'Karim'],
    ['karim099@gmail.com', 'Karim'],
  ])('reads a name from %s', (email, name) => expect(nameOf({ email })).toBe(name))
  it.each(['c253091@ugrad.iiuc.ac.bd', '20210204@x.edu', 'cse-2021001@x.edu', 'x@gmail.com', 'a1b2c3@gmail.com', undefined])(
    'gives no name for %s',
    (email) => expect(nameOf({ email })).toBe(''),
  )
})
