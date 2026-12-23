import { DEFAULT_DECK } from './validators'

// `deck: null` means "not picked yet", so the form can follow the active deck.
// `newDeck` is a string while a new deck is being named, otherwise null.
export const emptyDraft = { title: '', content: '', deck: null, newDeck: null }

export const draftFromCard = ({ title, content, deck }) => ({ title, content, deck, newDeck: null })

export const defaultDeck = ({ lastDeck, activeDeck }) => lastDeck || activeDeck || DEFAULT_DECK

export function draftValues({ title, content, deck, newDeck }, fallbackDeck) {
  return { title, content, deck: newDeck ?? deck ?? fallbackDeck }
}

// Compares what would be saved, so stray spaces do not count as a change.
export function isDirty(draft, card) {
  const values = draftValues(draft, card.deck)
  return ['title', 'content', 'deck'].some((field) => values[field].trim() !== card[field].trim())
}
