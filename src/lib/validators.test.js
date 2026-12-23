import { describe, expect, it } from 'vitest'
import { isEmail, validateAccount, validateCard } from './validators'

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

describe('validateAccount', () => {
  const ok = { email: 'a@gmail.com', password: 'secret1', confirm: 'secret1' }
  const fields = (values, isRegister) => Object.keys(validateAccount({ ...ok, ...values }, isRegister))
  it('accepts valid details', () => {
    expect(fields({}, true)).toEqual([])
    expect(fields({ confirm: '' }, false)).toEqual([])
  })
  it('names every field with a problem, first one first', () => {
    expect(fields({ email: 'a@', password: '' }, false)).toEqual(['email', 'password'])
    expect(fields({ email: '', password: 'short' }, true)).toEqual(['email', 'password'])
    expect(fields({ confirm: 'other' }, true)).toEqual(['confirm'])
  })
  it('leaves password rules to registration', () => {
    expect(fields({ password: 'short' }, false)).toEqual([])
  })
})
