import { useCallback, useEffect, useRef, useState } from 'react'
import { getUserCards, friendlyFirestoreError } from '@/lib/cardsService'

// The `loadNotes` pattern: fetch once on mount, and again after every mutation.
// status: 'loading' | 'error' (nothing to show) | 'ready'. When a refresh fails the status stays
// 'ready' with the cards already loaded, and `error` says they may be out of date.
export function useCards(uid) {
  const [cards, setCards] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const latest = useRef(0)

  const loadNotes = useCallback(async () => {
    if (!uid) return
    const request = ++latest.current
    setStatus((s) => (s === 'ready' ? s : 'loading'))
    try {
      const loaded = await getUserCards(uid)
      if (request !== latest.current) return // a newer load has taken over
      setCards(loaded)
      setError('')
      setStatus('ready')
    } catch (err) {
      if (request !== latest.current) return
      setError(friendlyFirestoreError(err))
      setStatus((s) => (s === 'ready' ? s : 'error'))
    }
  }, [uid])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadNotes()
  }, [loadNotes])

  return { cards, status, error, loadNotes }
}
