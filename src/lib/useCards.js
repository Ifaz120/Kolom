import { useCallback, useEffect, useState } from 'react'
import { getUserCards, friendlyFirestoreError } from '@/lib/cardsService'

// The `loadNotes` pattern: fetch once on mount, and again after every mutation.
export function useCards(uid) {
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotes = useCallback(async () => {
    if (!uid) return
    setError('')
    try {
      setCards(await getUserCards(uid))
    } catch (err) {
      setError(friendlyFirestoreError(err))
    } finally {
      setLoading(false)
    }
  }, [uid])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadNotes()
  }, [loadNotes])

  return { cards, loading, error, loadNotes }
}
