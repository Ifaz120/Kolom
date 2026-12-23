import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowDownUp, BookOpen, PencilLine, Search } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CardForm from '@/components/cards/CardForm'
import CardList from '@/components/cards/CardList'
import DeckFilter from '@/components/cards/DeckFilter'
import EmptyState from '@/components/common/EmptyState'
import LoadError from '@/components/common/LoadError'
import PageHeading from '@/components/common/PageHeading'
import StudyTab from '@/components/study/StudyTab'
import { useAuth } from '@/context/AuthContext'
import { defaultDeck, draftFromCard, emptyDraft, isDirty } from '@/lib/cardDraft'
import { createCard, deleteCard, friendlyFirestoreError, updateCard } from '@/lib/cardsService'
import { initialSession, studyReducer } from '@/lib/studySession'
import { useCards } from '@/lib/useCards'
import { usePageTitle } from '@/lib/usePageTitle'
import { createdMillis, deckOf, groupByDeck, scrollBehavior } from '@/lib/utils'

const SLOW_MS = 6000 // a write this old is probably waiting for the connection
const SLOW_MESSAGE =
  "Still saving. Your connection looks slow, but this will finish as soon as it can. Keep this page open. There's no need to save again."

export default function Notes() {
  const { user } = useAuth()
  const { cards, status, error: loadError, loadNotes } = useCards(user.uid)
  usePageTitle('My Cards')
  const [searchParams, setSearchParams] = useSearchParams()

  // Active tab and deck live in the URL (?tab=manage|study&deck=Name).
  const tab = searchParams.get('tab') === 'study' ? 'study' : 'manage'
  const deck = searchParams.get('deck') ?? ''

  const [editingId, setEditingId] = useState(null)
  // Two drafts, so editing a card never costs the new one being written.
  const [newDraft, setNewDraft] = useState(emptyDraft)
  const [editDraft, setEditDraft] = useState(emptyDraft)
  const [lastDeck, setLastDeck] = useState('')
  const [discard, setDiscard] = useState(null) // unsaved edit to confirm: { next: card to edit, or null }
  const [highlight, setHighlight] = useState(false)
  const [busy, setBusy] = useState(false)
  const [slow, setSlow] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const highlightTimer = useRef(null)

  const [session, dispatch] = useReducer(studyReducer, initialSession)
  const [shuffleOn, setShuffleOn] = useState(true)
  useEffect(() => {
    if (status === 'ready') dispatch({ type: 'cardsChanged', ids: cards.map((c) => c.id) })
  }, [cards, status])

  const decks = useMemo(() => groupByDeck(cards), [cards])
  const deckNames = useMemo(() => decks.map((d) => d.name), [decks])
  const activeDeck = deck && deckNames.includes(deck) ? deck : ''
  const editingCard = cards.find((c) => c.id === editingId) ?? null

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = cards.filter(
      (c) =>
        (!activeDeck || deckOf(c) === activeDeck) &&
        (!q || c.title.toLowerCase().includes(q) || c.content.toLowerCase().includes(q)),
    )
    return sort === 'oldest' ? [...list].sort((a, b) => createdMillis(a) - createdMillis(b)) : list
  }, [cards, activeDeck, search, sort])

  function updateParams(next) {
    const params = new URLSearchParams(searchParams)
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v)
      else params.delete(k)
    }
    setSearchParams(params, { replace: true })
  }

  const handleTabChange = (value) => updateParams({ tab: value })
  function handleDeckChange(value) {
    setLastDeck('')
    updateParams({ deck: value })
  }

  const editIsDirty = Boolean(editingCard) && isDirty(editDraft, editingCard)

  function openEdit(card) {
    setEditingId(card.id)
    setEditDraft(draftFromCard(card))
    showForm()
  }

  function showForm() {
    window.scrollTo({ top: 0, behavior: scrollBehavior() })
    setHighlight(true)
    clearTimeout(highlightTimer.current)
    highlightTimer.current = setTimeout(() => setHighlight(false), 1400)
  }

  function handleEdit(card) {
    if (card.id === editingId) showForm()
    else if (editIsDirty) setDiscard({ next: card })
    else openEdit(card)
  }

  function handleCancel() {
    if (editIsDirty) setDiscard({ next: null })
    else setEditingId(null)
  }

  function handleDiscard() {
    if (discard.next) openEdit(discard.next)
    else setEditingId(null)
    setDiscard(null)
  }

  // Runs one write. A slow one is never reported as failed: Firestore still sends it later, so
  // trying again would create a duplicate.
  async function save(write) {
    setBusy(true)
    setError('')
    const timer = setTimeout(() => setSlow(true), SLOW_MS)
    try {
      await write()
      clearTimeout(timer)
      setSlow(false)
      await loadNotes()
    } catch (err) {
      const message = friendlyFirestoreError(err)
      setError(message)
      toast.error(message)
    } finally {
      clearTimeout(timer)
      setSlow(false)
      setBusy(false)
    }
  }

  const handleSubmit = (values) =>
    save(async () => {
      if (editingId) {
        await updateCard(editingId, values)
        setEditingId(null)
        toast.success('Card updated')
      } else {
        await createCard(values)
        setNewDraft(emptyDraft)
        setLastDeck(values.deck.trim())
        toast.success('Card added')
      }
    })

  async function handleDelete() {
    const target = deleteTarget
    if (!target) return
    await save(async () => {
      await deleteCard(target.id)
      if (editingId === target.id) setEditingId(null)
      toast.success('Card deleted')
    })
    setDeleteTarget(null)
  }

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
  const summary = {
    loading: 'Loading your cards…',
    error: 'Your cards could not be loaded.',
    ready: `${plural(cards.length, 'card')} in ${plural(decks.length, 'deck')}`,
  }[status]

  return (
    <div>
      <PageHeading
        title="My Cards"
        description={summary}
      />

      <div className="mb-5 space-y-3 empty:hidden">
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {slow && (
          <Alert role="status">
            <AlertDescription className="text-foreground">{SLOW_MESSAGE}</AlertDescription>
          </Alert>
        )}
        {status === 'ready' && loadError && <LoadError stale message={loadError} onRetry={loadNotes} />}
      </div>

      <Tabs value={tab} onValueChange={handleTabChange}>
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="manage" className="sm:min-w-32">
            <PencilLine /> Manage
          </TabsTrigger>
          <TabsTrigger value="study" className="sm:min-w-32">
            <BookOpen /> Study
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manage" className="space-y-8">
          <div className="mx-auto max-w-2xl lg:mx-0">
            <CardForm
              key={editingCard?.id ?? 'new'}
              editing={Boolean(editingCard)}
              draft={editingCard ? editDraft : newDraft}
              onDraftChange={(change) => (editingCard ? setEditDraft : setNewDraft)((d) => ({ ...d, ...change }))}
              fallbackDeck={editingCard?.deck ?? defaultDeck({ lastDeck, activeDeck })}
              decks={deckNames}
              busy={busy}
              highlight={highlight}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>

          {status === 'error' ? (
            <LoadError message={loadError} onRetry={loadNotes} />
          ) : (
            <section aria-label="Your cards" className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search questions and answers"
                    aria-label="Search cards"
                    className="pl-9"
                  />
                </div>
                <Button
                  variant="outline"
                  className="h-11"
                  onClick={() => setSort((s) => (s === 'newest' ? 'oldest' : 'newest'))}
                  aria-label={`Sort order: ${sort}. Press to switch`}
                >
                  <ArrowDownUp /> {sort === 'newest' ? 'Newest first' : 'Oldest first'}
                </Button>
              </div>
              <DeckFilter decks={decks} value={activeDeck} onDeckChange={handleDeckChange} totalCount={cards.length} />

              {status === 'loading' ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-40 rounded-paper" />)}
                </div>
              ) : cards.length === 0 ? (
                <EmptyState title="Your desk is empty." description="Write your first card above. A question on the front, the answer on the back." />
              ) : visible.length === 0 ? (
                <EmptyState title="No cards match." description="Try a different search, or pick another deck." />
              ) : (
                <CardList cards={visible} editingId={editingId} busy={busy} onEdit={handleEdit} onDelete={setDeleteTarget} />
              )}
            </section>
          )}
        </TabsContent>

        <TabsContent value="study">
          {status === 'loading' && <Skeleton className="mx-auto h-72 max-w-xl rounded-xl" />}
          {status === 'error' && <LoadError message={loadError} onRetry={loadNotes} />}
          {status === 'ready' && (
            <StudyTab
              cards={cards}
              deck={activeDeck}
              onDeckChange={handleDeckChange}
              session={session}
              dispatch={dispatch}
              shuffleOn={shuffleOn}
              onShuffleChange={setShuffleOn}
            />
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={Boolean(discard)} onOpenChange={(open) => !open && setDiscard(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You changed this card but haven&apos;t saved it yet.
              {editingCard && <span className="mt-2 line-clamp-2 font-medium wrap-anywhere text-foreground">{editingCard.title}</span>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={handleDiscard}>Discard changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this card?</AlertDialogTitle>
            <AlertDialogDescription>
              {slow ? 'Still deleting. Your connection looks slow. You can close this message; the card will go as soon as it can.' : "This can't be undone."}
              {deleteTarget && <span className="mt-2 line-clamp-2 font-medium wrap-anywhere text-foreground">{deleteTarget.title}</span>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy && !slow}>{busy ? 'Close' : 'Keep card'}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleDelete()
              }}
              disabled={busy}
              variant="destructive"
            >
              Delete card
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
