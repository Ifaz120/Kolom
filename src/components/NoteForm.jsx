import { useEffect, useState } from 'react'
import { Loader2, Save, X } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CONTENT_MAX, TITLE_MAX, validateNote } from '@/lib/validators'

const EMPTY = { title: '', content: '' }

export default function NoteForm({ initialValues = EMPTY, editingId = null, onSubmit, onCancel, busy = false }) {
  const [title, setTitle] = useState(initialValues.title)
  const [content, setContent] = useState(initialValues.content)
  const [error, setError] = useState('')

  // Load the note being edited (or reset to blank) whenever the editing target changes.
  useEffect(() => {
    setTitle(initialValues.title)
    setContent(initialValues.content)
    setError('')
  }, [editingId, initialValues.title, initialValues.content])

  async function handleSubmit(e) {
    e.preventDefault()
    const problem = validateNote({ title, content })
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    const ok = await onSubmit({ title: title.trim(), content: content.trim() })
    if (ok) {
      setTitle('')
      setContent('')
    }
  }

  function handleCancel() {
    setTitle(EMPTY.title)
    setContent(EMPTY.content)
    setError('')
    onCancel?.()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{editingId ? 'Edit note' : 'New note'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="note-title">Title</Label>
              <span className={`text-xs ${title.length > TITLE_MAX ? 'text-destructive' : 'text-muted-foreground'}`}>
                {title.length}/{TITLE_MAX}
              </span>
            </div>
            <Input id="note-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Data Structures – Week 4" disabled={busy} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="note-content">Content</Label>
              <span className={`text-xs ${content.length > CONTENT_MAX ? 'text-destructive' : 'text-muted-foreground'}`}>
                {content.length}/{CONTENT_MAX}
              </span>
            </div>
            <Textarea id="note-content" rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your note…" disabled={busy} />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Save />}
              {editingId ? 'Update note' : 'Add note'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={handleCancel} disabled={busy}>
                <X /> Cancel edit
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
