import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Kolom` : 'Kolom (কলম) · Flashcards for university students'
  }, [title])
}
