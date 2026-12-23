// The study session as a pure reducer. `Notes` holds the state, so a session survives a trip to
// the Manage tab. It stores card ids, not cards: an edited card shows its new text.
export const initialSession = {
  phase: 'setup', // 'setup' | 'session' | 'result'
  queue: [], // ids still to answer; the first one is on screen
  finished: [], // ids answered "Got it"
  known: [], // finished ids that never needed a second look
  missed: [], // ids marked "Review again" at least once
  sourceIds: [], // what "Study again" starts over with (a retry round keeps the original deck)
  total: 0,
  flipped: false,
  turn: 0, // goes up every time a card is put on screen
  lastAction: 'known',
}

export const currentId = (session) => session.queue[0]
export const hasAnswers = (session) => session.finished.length > 0 || session.missed.length > 0

export function sessionProgress({ finished, missed, queue, total }) {
  return {
    done: finished.length,
    total,
    percent: total ? Math.round((finished.length / total) * 100) : 0,
    toRevisit: queue.filter((id) => missed.includes(id)).length,
  }
}

function nextCard(session, changes) {
  const next = { ...session, ...changes, flipped: false, turn: session.turn + 1 }
  return next.queue.length ? next : { ...next, phase: 'result' }
}

export function studyReducer(session, action) {
  if (action.type === 'start') {
    if (!action.ids.length) return session
    return {
      ...initialSession,
      phase: 'session',
      queue: action.ids,
      sourceIds: action.sourceIds ?? action.ids,
      total: action.ids.length,
      turn: session.turn + 1,
    }
  }
  if (action.type === 'end') return initialSession
  if (session.phase !== 'session') return session

  const [id, ...rest] = session.queue
  switch (action.type) {
    case 'flip':
      return { ...session, flipped: !session.flipped }
    case 'known':
      if (!session.flipped) return session
      return nextCard(session, {
        queue: rest,
        finished: [...session.finished, id],
        known: session.missed.includes(id) ? session.known : [...session.known, id],
        lastAction: 'known',
      })
    case 'review':
      if (!session.flipped) return session
      return nextCard(session, {
        queue: [...rest, id],
        missed: session.missed.includes(id) ? session.missed : [...session.missed, id],
        lastAction: 'review',
      })
    case 'cardsChanged': {
      const queue = session.queue.filter((q) => action.ids.includes(q))
      const removed = session.queue.length - queue.length
      if (!removed) return session
      // Finished cards keep counting after they are deleted, so progress never moves back.
      if (!queue.length && !session.finished.length) return initialSession
      const changes = { queue, total: session.total - removed }
      return queue[0] === id ? { ...session, ...changes } : nextCard(session, changes)
    }
    default:
      return session
  }
}
