// Deciding what a swipe on the study card means. Kept apart from the component so it can be tested.
export const COMMIT_AT = 0.35 // share of the card's width it must be heading past
const MIN_OFFSET = 24 // px; anything shorter is a tap or a slip
const DECELERATION = 0.998 // per millisecond, the same feel as scrolling

// Where the card would come to rest if it slid on from here at this speed (px per second).
export function projected(offset, velocity) {
  return offset + ((velocity / 1000) * DECELERATION) / (1 - DECELERATION)
}

// -> 'known' (right), 'review' (left) or null (spring back). A quick flick counts even when it is
// short, and pulling back before letting go cancels.
export function swipeResult({ offset, velocity, width }) {
  if (Math.abs(offset) < MIN_OFFSET) return null
  const end = projected(offset, velocity)
  if (Math.sign(end) !== Math.sign(offset) || Math.abs(end) < width * COMMIT_AT) return null
  return end > 0 ? 'known' : 'review'
}
