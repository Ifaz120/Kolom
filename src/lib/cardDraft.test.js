import { describe, expect, it } from 'vitest'
import { defaultDeck, draftFromCard, draftValues, emptyDraft, isDirty } from './cardDraft'

const card = { id: '1', title: 'Q', content: 'A', deck: 'DSA' }

describe('defaultDeck', () => {
  it('prefers the last used deck, then the active one, then General', () => {
    expect(defaultDeck({ lastDeck: 'CSE-2340', activeDeck: 'DSA' })).toBe('CSE-2340')
    expect(defaultDeck({ lastDeck: '', activeDeck: 'DSA' })).toBe('DSA')
    expect(defaultDeck({ lastDeck: '', activeDeck: '' })).toBe('General')
  })
})

describe('draftValues', () => {
  it('uses the default deck until one is picked', () => {
    expect(draftValues({ ...emptyDraft, title: 'Q', content: 'A' }, 'DSA')).toEqual({ title: 'Q', content: 'A', deck: 'DSA' })
    expect(draftValues({ ...emptyDraft, deck: 'Viva' }, 'DSA').deck).toBe('Viva')
  })
  it('uses the typed name for a new deck, even while it is still empty', () => {
    expect(draftValues({ ...emptyDraft, newDeck: 'Physics' }, 'DSA').deck).toBe('Physics')
    expect(draftValues({ ...emptyDraft, newDeck: '' }, 'DSA').deck).toBe('')
  })
})

describe('isDirty', () => {
  it('is clean right after opening a card', () => {
    expect(isDirty(draftFromCard(card), card)).toBe(false)
  })
  it.each([{ title: 'Q2' }, { content: '' }, { deck: 'Viva' }, { newDeck: 'Physics' }])('notices %o', (change) => {
    expect(isDirty({ ...draftFromCard(card), ...change }, card)).toBe(true)
  })
  it('is clean again when the change is undone', () => {
    expect(isDirty({ ...draftFromCard(card), title: 'Q ' }, card)).toBe(false)
  })
})
