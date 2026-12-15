import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { createNote, deleteNote, getUserNotes, updateNote } from '@/lib/notesService'
import PageHeading from '@/components/PageHeading'
import NoteForm from '@/components/NoteForm'
import NoteList from '@/components/NoteList'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function Notes() {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const loadNotes = useCallback(async () => {
    setLoading(true)
    try {
      setNotes(await getUserNotes(user.uid))
      setError('')
    } catch {
      setError('Could not load your notes. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user.uid])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const editingNote = useMemo(() => notes.find((n) => n.id === editingId) ?? null, [notes, editingId])
  const initialValues = useMemo(
    () => ({ title: editingNote?.title ?? '', content: editingNote?.content ?? '' }),
    [editingNote],
  )

  async function handleSubmit(values) {
    setBusy(true)
    setError('')
    try {
      if (editingId) {
        await updateNote(editingId, values)
        toast.success('Note updated.')
        setEditingId(null)
      } else {
        await createNote(values)
        toast.success('Note added.')
      }
      await loadNotes()
      return true
    } catch (err) {
      const message = err?.code === 'permission-denied' ? 'You do not have permission to do that.' : err?.message || 'Could not save the note.'
      setError(message)
      toast.error(message)
      return false
    } finally {
      setBusy(false)
    }
  }

  function handleEdit(note) {
    setEditingId(note.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(note) {
    setDeletingId(note.id)
    setError('')
    try {
      await deleteNote(note.id)
      if (editingId === note.id) setEditingId(null)
      toast.success('Note deleted.')
      await loadNotes()
    } catch {
      setError('Could not delete the note. Please try again.')
      toast.error('Could not delete the note.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading title="My Notes" description="Private notes, visible only to you." />

      {error && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <NoteForm
        initialValues={initialValues}
        editingId={editingId}
        onSubmit={handleSubmit}
        onCancel={() => setEditingId(null)}
        busy={busy}
      />

      <NoteList notes={notes} loading={loading} deletingId={deletingId} onEdit={handleEdit} onDelete={handleDelete} />
    </div>
  )
}
