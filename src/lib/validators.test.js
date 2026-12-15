import { describe, expect, it } from 'vitest'
import { isAcBd, validateCard } from './validators'

describe('isAcBd', () => {
  it.each(['student@iiuc.ac.bd', 'x@ugrad.iiuc.ac.bd', 'x@ac.bd', '  Student@IIUC.AC.BD  '])(
    'accepts %s',
    (email) => expect(isAcBd(email)).toBe(true),
  )
  it.each(['x@gmail.com', 'x@fakeac.bd', 'x@ac.bd.com', 'x@iiuc.ac.bd.evil.com', '', 'ac.bd', null])(
    'rejects %s',
    (email) => expect(isAcBd(email)).toBe(false),
  )
})

describe('validateCard', () => {
  it('accepts a valid card', () => {
    expect(validateCard({ title: 'Q', content: 'A', deck: 'General' })).toBe('')
  })
  it('rejects empty and oversized fields', () => {
    expect(validateCard({ title: ' ', content: 'A', deck: 'D' })).not.toBe('')
    expect(validateCard({ title: 'Q', content: '', deck: 'D' })).not.toBe('')
    expect(validateCard({ title: 'Q', content: 'A', deck: '' })).not.toBe('')
    expect(validateCard({ title: 'x'.repeat(201), content: 'A', deck: 'D' })).not.toBe('')
    expect(validateCard({ title: 'Q', content: 'x'.repeat(2001), deck: 'D' })).not.toBe('')
    expect(validateCard({ title: 'Q', content: 'A', deck: 'x'.repeat(41) })).not.toBe('')
  })
})
