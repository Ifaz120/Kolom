import { describe, expect, it } from 'vitest'
import { swipeResult } from './swipe'

const swipe = (offset, velocity = 0) => swipeResult({ offset, velocity, width: 340 })

describe('swipeResult', () => {
  it('reads the direction once the card is far enough', () => {
    expect(swipe(150)).toBe('known')
    expect(swipe(-150)).toBe('review')
  })
  it('springs back when released early', () => {
    expect(swipe(80)).toBe(null)
    expect(swipe(-80)).toBe(null)
  })
  it('accepts a short, fast flick', () => {
    expect(swipe(50, 400)).toBe('known')
    expect(swipe(-50, -400)).toBe('review')
  })
  it('cancels when the card is pulled back before letting go', () => {
    expect(swipe(150, -300)).toBe(null)
    expect(swipe(150, -2000)).toBe(null)
  })
  it('ignores a tap that moved a little, however fast', () => {
    expect(swipe(10, 3000)).toBe(null)
  })
})
