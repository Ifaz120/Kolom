import NoteItem from '@/components/NoteItem'
import EmptyState from '@/components/EmptyState'
import { Skeleton } from '@/components/ui/skeleton'

export default function NoteList({ notes, onEdit, onDelete, loading = false, deletingId = null, emptyTitle, emptyDescription }) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Loading notes">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-3 rounded-xl border bg-card p-6">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
      </div>
    )
  }

  if (notes.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} />

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {notes.map((note) => (
        <li key={note.id}>
          <NoteItem note={note} onEdit={onEdit} onDelete={onDelete} deleting={deletingId === note.id} />
        </li>
      ))}
    </ul>
  )
}
