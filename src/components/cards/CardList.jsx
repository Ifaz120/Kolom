import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import CardItem from '@/components/cards/CardItem'
import { settle } from '@/lib/motion'

// `cards` is what to show; `allCards` is everything loaded, whatever the search or deck.
export default function CardList({ cards, allCards, editingId, busy, onEdit, onDelete }) {
  // A card arrives once: with the page, or sliding in from the form when it has just been written.
  // Searching and filtering happen too often to animate.
  const [known] = useState(() => new Set())
  useEffect(() => {
    allCards.forEach((c) => known.add(c.id))
  }, [allCards, known])

  const arrival = (id) => {
    if (known.size === 0) return { opacity: 0, y: 10 }
    return known.has(id) ? false : { opacity: 0, x: -28 }
  }

  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {cards.map((card, i) => (
        <motion.li
          key={card.id}
          className="min-w-0"
          initial={arrival(card.id)}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ ...settle, delay: known.size === 0 ? Math.min(i, 8) * 0.04 : 0 }}
        >
          <CardItem card={card} isEditing={editingId === card.id} disabled={busy} onEdit={onEdit} onDelete={onDelete} />
        </motion.li>
      ))}
    </ul>
  )
}
