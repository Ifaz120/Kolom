import { describe, expect, it } from 'vitest'
import { currentId, hasAnswers, initialSession, sessionProgress, studyReducer } from './studySession'

const start = (...ids) => ({ type: 'start', ids })
const play = (...actions) =>
  actions.map((a) => (typeof a === 'string' ? { type: a } : a)).reduce(studyReducer, initialSession)

describe('studyReducer', () => {
  it('starts on the first card, question side up', () => {
    const s = play(start('a', 'b'))
    expect(s.phase).toBe('session')
    expect(currentId(s)).toBe('a')
    expect(s.flipped).toBe(false)
  })

  it('does not start a session without cards', () => {
    expect(play(start())).toEqual(initialSession)
  })

  it('flips there and back', () => {
    expect(play(start('a'), 'flip').flipped).toBe(true)
    expect(play(start('a'), 'flip', 'flip').flipped).toBe(false)
  })

  it('ignores an answer until the card is flipped', () => {
    const s = play(start('a', 'b'), 'known')
    expect(currentId(s)).toBe('a')
    expect(hasAnswers(s)).toBe(false)
  })

  it('moves on after "Got it", with the next card question side up', () => {
    const s = play(start('a', 'b'), 'flip', 'known')
    expect(currentId(s)).toBe('b')
    expect(s.flipped).toBe(false)
    expect(s.known).toEqual(['a'])
  })

  it('brings a "Review again" card back at the end of the round', () => {
    const s = play(start('a', 'b'), 'flip', 'review')
    expect(currentId(s)).toBe('b')
    expect(currentId(play(start('a', 'b'), 'flip', 'review', 'flip', 'known'))).toBe('a')
  })

  it('gives every showing its own turn, even when the same card comes straight back', () => {
    const before = play(start('a'), 'flip')
    const after = studyReducer(before, { type: 'review' })
    expect(currentId(after)).toBe('a')
    expect(after.turn).not.toBe(before.turn)
  })

  it('does not count a card as known first time once it was reviewed', () => {
    const s = play(start('a', 'b'), 'flip', 'review', 'flip', 'known', 'flip', 'known')
    expect(s.phase).toBe('result')
    expect(s.known).toEqual(['b'])
    expect(s.missed).toEqual(['a'])
  })

  it('ends back at setup', () => {
    expect(play(start('a', 'b'), 'flip', 'known', 'end')).toEqual(initialSession)
  })

  it('remembers the original deck through a retry round', () => {
    const s = play(start('a', 'b', 'c'), { type: 'start', ids: ['b'], sourceIds: ['a', 'b', 'c'] })
    expect(s.total).toBe(1)
    expect(s.sourceIds).toEqual(['a', 'b', 'c'])
  })
})

describe('sessionProgress', () => {
  it('counts finished cards out of a fixed total', () => {
    expect(sessionProgress(play(start('a', 'b', 'c', 'd'), 'flip', 'known'))).toEqual({
      done: 1,
      total: 4,
      percent: 25,
      toRevisit: 0,
    })
  })

  it('never goes back or changes its total when cards are reviewed', () => {
    let s = play(start('a', 'b', 'c'))
    let last = 0
    for (const type of ['known', 'review', 'review', 'review', 'known', 'known']) {
      s = studyReducer(studyReducer(s, { type: 'flip' }), { type })
      const { percent, total } = sessionProgress(s)
      expect(total).toBe(3)
      expect(percent).toBeGreaterThanOrEqual(last)
      last = percent
    }
    expect(s.phase).toBe('result')
    expect(last).toBe(100)
  })

  it('says how many cards are waiting for another look', () => {
    expect(sessionProgress(play(start('a', 'b', 'c'), 'flip', 'review', 'flip', 'review')).toRevisit).toBe(2)
    expect(sessionProgress(play(start('a', 'b'), 'flip', 'review', 'flip', 'known', 'flip', 'known')).toRevisit).toBe(0)
  })
})

describe('cards deleted while a session is paused', () => {
  const sync = (...ids) => ({ type: 'cardsChanged', ids })

  it('leaves the session alone when nothing it needs has gone', () => {
    const s = play(start('a', 'b'), 'flip')
    expect(studyReducer(s, sync('a', 'b', 'new'))).toBe(s)
  })

  it('drops a waiting card without touching the one on screen', () => {
    const s = play(start('a', 'b', 'c'), 'flip', sync('a', 'c'))
    expect(currentId(s)).toBe('a')
    expect(s.flipped).toBe(true)
    expect(s.total).toBe(2)
  })

  it('shows the next card, question side up, when the one on screen is deleted', () => {
    const s = play(start('a', 'b'), 'flip', sync('b'))
    expect(currentId(s)).toBe('b')
    expect(s.flipped).toBe(false)
  })

  it('does not move progress back when a finished card is deleted', () => {
    const s = play(start('a', 'b', 'c', 'd'), 'flip', 'known', sync('b', 'c', 'd'))
    expect(sessionProgress(s).percent).toBe(25)
  })

  it('finishes when only the unanswered cards are deleted, and resets when nothing was answered', () => {
    expect(play(start('a', 'b'), 'flip', 'known', sync('a')).phase).toBe('result')
    expect(play(start('a', 'b'), sync())).toEqual(initialSession)
  })
})
