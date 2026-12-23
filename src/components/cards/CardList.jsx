import { motion } from 'motion/react'
import CardItem from '@/components/cards/CardItem'
import { settle } from '@/lib/motion'

export default function CardList({ cards, editingId, busy, onEdit, onDelete }) {
  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {cards.map((card, i) => (
        <motion.li
          key={card.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...settle, delay: Math.min(i, 8) * 0.04 }}
        >
          <CardItem card={card} isEditing={editingId === card.id} disabled={busy} onEdit={onEdit} onDelete={onDelete} />
        </motion.li>
      ))}
    </ul>
  )
}
