import { describe, expect, it } from 'vitest'
import { isEmail, validateCard } from './validators'

describe('isEmail', () => {
  it.each(['someone@gmail.com', 'x@ugrad.iiuc.ac.bd', 'first.last+tag@mail.co.uk', '  Student@IIUC.AC.BD  '])(
    'accepts %s',
    (email) => expect(isEmail(email)).toBe(true),
  )
  it.each(['', 'gmail.com', 'x@gmail', '@gmail.com', 'a b@gmail.com', 'x@y@gmail.com', null])(
    'rejects %s',
    (email) => expect(isEmail(email)).toBe(false),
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
