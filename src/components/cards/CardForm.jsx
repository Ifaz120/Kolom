import { useMemo, useRef, useState } from 'react'
import { Loader2, Plus, Save } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import CardPreview from '@/components/cards/CardPreview'
import { draftValues } from '@/lib/cardDraft'
import { focusIfLost } from '@/lib/focus'
import { CONTENT_MAX, DECK_MAX, TITLE_MAX, validateCard } from '@/lib/validators'
import { cn } from '@/lib/utils'

const NEW_DECK = '__new__'
const MOD_KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'

function Counter({ value, max }) {
  return (
    <span className={cn('text-sm tabular-nums', value > max * 0.95 ? 'text-margin' : 'text-muted-foreground')}>
      {value}/{max}
    </span>
  )
}

// The draft lives in Notes, so a half-written card survives a switch to the Study tab.
// `fallbackDeck` is shown until the student picks a deck. `onSubmit` resolves to true once saved.
// `compact` is the version beside the list, with a live preview.
// `locked` while the card is being written to the database; `busy` until the list is fresh again.
export default function CardForm({
  draft, onDraftChange, fallbackDeck, editing, decks, busy, locked, message, notice, compact = false, heading: Heading = 'h2', onSubmit, onCancel,
}) {
  const [problem, setProblem] = useState('')
  const [side, setSide] = useState('front')
  const formRef = useRef(null)
  const titleRef = useRef(null)
  const contentRef = useRef(null)
  const newDeckRef = useRef(null)
  const submitRef = useRef(null)
  const { title, content, newDeck } = draft
  const naming = newDeck !== null
  const values = draftValues(draft, fallbackDeck)
  const choice = naming ? NEW_DECK : values.deck
  const error = problem || message
  const invalid = problem && (!title.trim() ? 'title' : !content.trim() ? 'content' : 'deck')

  const options = useMemo(
    () => [...new Set([...decks, fallbackDeck, ...(draft.deck ? [draft.deck] : [])])],
    [decks, fallbackDeck, draft.deck],
  )

  function change(part) {
    setProblem('')
    onDraftChange(part)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    const found = validateCard(values)
    setProblem(found)
    if (found) {
      const field = !title.trim() ? titleRef : !content.trim() ? contentRef : newDeckRef
      field.current?.focus()
      return
    }
    const saved = await onSubmit(values)
    // Straight on to the next card.
    if (saved && !editing) titleRef.current?.focus({ preventScroll: true })
    else if (!saved) focusIfLost(submitRef.current)
  }

  function handleKeyDown(e) {
    if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return
    e.preventDefault()
    if (!e.repeat) formRef.current.requestSubmit()
  }

  const field = (name) => ({ 'aria-invalid': invalid === name || undefined, 'aria-describedby': invalid === name ? 'card-error' : undefined })

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      aria-label={editing ? 'Edit card' : 'New card'}
      className="space-y-4"
    >
      <div className="flex min-h-9 items-center justify-between gap-3">
        <Heading className="font-display text-h3 font-semibold">{editing ? 'Edit card' : 'Write a card'}</Heading>
        {/* In the sheet, its close button does this. */}
        {editing && compact && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={busy} className="-mr-2">
            Cancel edit
          </Button>
        )}
      </div>

      {compact && <CardPreview title={title} content={content} deck={values.deck} side={side} />}

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="card-title">Question</Label>
          <Counter value={title.length} max={TITLE_MAX} />
        </div>
        <Textarea
          ref={titleRef}
          id="card-title"
          value={title}
          onChange={(e) => change({ title: e.target.value })}
          onFocus={() => setSide('front')}
          maxLength={TITLE_MAX}
          rows={2}
          placeholder="What is the time complexity of binary search?"
          className="max-h-36 min-h-17 font-display text-lg leading-snug"
          readOnly={locked}
          {...field('title')}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="card-content">Answer</Label>
          <Counter value={content.length} max={CONTENT_MAX} />
        </div>
        <Textarea
          ref={contentRef}
          id="card-content"
          value={content}
          onChange={(e) => change({ content: e.target.value })}
          onFocus={() => setSide('back')}
          maxLength={CONTENT_MAX}
          rows={3}
          placeholder="O(log n): each step halves the search range."
          className="max-h-60 min-h-22"
          readOnly={locked}
          {...field('content')}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="card-deck">Deck</Label>
          <p className="hidden text-sm text-muted-foreground pointer-fine:block">{MOD_KEY} + Enter to save</p>
        </div>
        <div className={cn('grid grid-cols-1 gap-2', compact ? 'grid-cols-[minmax(0,1fr)_auto]' : 'gap-y-4')}>
          <Select value={choice} onValueChange={(value) => change(value === NEW_DECK ? { newDeck: '' } : { deck: value, newDeck: null })} disabled={locked}>
            <SelectTrigger id="card-deck">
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
              onChange={(e) => change({ newDeck: e.target.value })}
              maxLength={DECK_MAX}
              placeholder="e.g. CSE-2340"
              readOnly={locked}
              className={compact ? 'col-start-1' : undefined}
              {...field('deck')}
            />
          )}
          <Button ref={submitRef} type="submit" disabled={busy} className={cn('h-11', compact && 'col-start-2 row-start-1')}>
            {busy ? <Loader2 className="animate-spin" /> : editing ? <Save /> : <Plus />}
            {editing ? 'Update card' : 'Add card'}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" role="alert" id="card-error">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {notice && (
        <Alert role="status">
          <AlertDescription className="text-foreground">{notice}</AlertDescription>
        </Alert>
      )}
    </form>
  )
}
