import { useMemo, useRef, useState } from 'react'
import { Loader2, Plus, Save } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { draftValues } from '@/lib/cardDraft'
import { CONTENT_MAX, DECK_MAX, TITLE_MAX, validateCard } from '@/lib/validators'
import { cn } from '@/lib/utils'

const NEW_DECK = '__new__'

function Counter({ value, max }) {
  return (
    <span className={cn('text-xs tabular-nums', value > max * 0.95 ? 'text-margin' : 'text-muted-foreground')}>
      {value}/{max}
    </span>
  )
}

// The draft lives in Notes, so a half-written card survives a switch to the Study tab.
// `fallbackDeck` is shown until the student picks a deck.
export default function CardForm({ draft, onDraftChange, fallbackDeck, editing, decks, busy, highlight, onSubmit, onCancel }) {
  const [error, setError] = useState('')
  const newDeckRef = useRef(null)
  const { title, content, newDeck } = draft
  const naming = newDeck !== null
  const values = draftValues(draft, fallbackDeck)
  const choice = naming ? NEW_DECK : values.deck

  const options = useMemo(
    () => [...new Set([...decks, fallbackDeck, ...(draft.deck ? [draft.deck] : [])])],
    [decks, fallbackDeck, draft.deck],
  )

  function chooseDeck(value) {
    onDraftChange(value === NEW_DECK ? { newDeck: '' } : { deck: value, newDeck: null })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const problem = validateCard(values)
    setError(problem)
    if (!problem) onSubmit(values)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={editing ? 'Edit card' : 'New card'}
      className={cn(
        'index-card index-card--pad space-y-5 p-5 pr-5 transition-shadow duration-500 sm:p-6 sm:[--pad:1.5rem]',
        highlight && 'ring-2 ring-primary shadow-lift',
      )}
    >
      <h2 className="text-2xl font-semibold">{editing ? 'Edit card' : 'Write a card'}</h2>

      <div aria-live="polite" className="empty:hidden">
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="card-title">Question</Label>
          <Counter value={title.length} max={TITLE_MAX} />
        </div>
        <Textarea
          id="card-title"
          value={title}
          onChange={(e) => onDraftChange({ title: e.target.value })}
          maxLength={TITLE_MAX}
          rows={2}
          placeholder="What is the time complexity of binary search?"
          className="min-h-16 bg-card/70 font-display text-lg"
          disabled={busy}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="card-content">Answer</Label>
          <Counter value={content.length} max={CONTENT_MAX} />
        </div>
        <Textarea
          id="card-content"
          value={content}
          onChange={(e) => onDraftChange({ content: e.target.value })}
          maxLength={CONTENT_MAX}
          rows={4}
          placeholder="O(log n): each step halves the search range."
          className="min-h-28 bg-card/70"
          disabled={busy}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="card-deck">Deck</Label>
        <div className={cn('grid grid-cols-1 gap-3', naming && 'sm:grid-cols-2')}>
          <Select value={choice} onValueChange={chooseDeck} disabled={busy}>
            <SelectTrigger id="card-deck" className="bg-card/70">
              <SelectValue placeholder="Choose a deck" />
            </SelectTrigger>
            <SelectContent
              onCloseAutoFocus={(e) => {
                // "New deck…" was picked: go to the name field instead of back to the menu button.
                if (!newDeckRef.current) return
                e.preventDefault()
                newDeckRef.current.focus()
              }}
            >
              {options.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
              <SelectSeparator />
              <SelectItem value={NEW_DECK}>New deck…</SelectItem>
            </SelectContent>
          </Select>
          {naming && (
            <Input
              ref={newDeckRef}
              aria-label="New deck name"
              value={newDeck}
              onChange={(e) => onDraftChange({ newDeck: e.target.value })}
              maxLength={DECK_MAX}
              placeholder="e.g. CSE-2340"
              className="bg-card/70"
              disabled={busy}
            />
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {editing && (
          <Button type="button" variant="ghost" size="lg" className="text-sm" onClick={onCancel} disabled={busy}>
            Cancel edit
          </Button>
        )}
        <Button type="submit" size="lg" className="text-sm" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : editing ? <Save /> : <Plus />}
          {editing ? 'Update card' : 'Add card'}
        </Button>
      </div>
    </form>
  )
}
