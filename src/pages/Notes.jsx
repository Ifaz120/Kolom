import { useMemo, useRef, useState } from 'react'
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
import PageHeading from '@/components/common/PageHeading'
import StudyTab from '@/components/study/StudyTab'
import { useAuth } from '@/context/AuthContext'
import { createCard, deleteCard, friendlyFirestoreError, updateCard } from '@/lib/cardsService'
import { useCards } from '@/lib/useCards'
import { createdMillis, deckOf, groupByDeck } from '@/lib/utils'

export default function Notes() {
  const { user } = useAuth()
  const { cards, loading, error: loadError, loadNotes } = useCards(user.uid)
  const [searchParams, setSearchParams] = useSearchParams()

  // Active tab and deck live in the URL (?tab=manage|study&deck=Name).
  const tab = searchParams.get('tab') === 'study' ? 'study' : 'manage'
  const deck = searchParams.get('deck') ?? ''

  const [editingId, setEditingId] = useState(null)
  const [formKey, setFormKey] = useState(0)
  const [highlight, setHighlight] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const highlightTimer = useRef(null)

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
  const handleDeckChange = (value) => updateParams({ deck: value })

  function handleEdit(card) {
    updateParams({ tab: 'manage' })
    setEditingId(card.id)
    setFormKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setHighlight(true)
    clearTimeout(highlightTimer.current)
    highlightTimer.current = setTimeout(() => setHighlight(false), 1400)
  }

  function handleCancel() {
    setEditingId(null)
    setFormKey((k) => k + 1)
  }

  async function handleSubmit(values) {
    setBusy(true)
    setError('')
    try {
      if (editingId) {
        await updateCard(editingId, values)
        toast.success('Card updated')
      } else {
        await createCard(values)
        toast.success('Card added')
      }
      setEditingId(null)
      setFormKey((k) => k + 1)
      await loadNotes()
    } catch (err) {
      const message = friendlyFirestoreError(err)
      setError(message)
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    const target = deleteTarget
    if (!target) return
    setBusy(true)
    setError('')
    try {
      await deleteCard(target.id)
      if (editingId === target.id) handleCancel()
      toast.success('Card deleted')
      await loadNotes()
    } catch (err) {
      const message = friendlyFirestoreError(err)
      setError(message)
      toast.error(message)
    } finally {
      setDeleteTarget(null)
      setBusy(false)
    }
  }

  const shownError = error || loadError

  return (
    <div>
      <PageHeading
        title="My Cards"
        description={loading ? 'Loading your cards…' : `${cards.length} ${cards.length === 1 ? 'card' : 'cards'} in ${decks.length} ${decks.length === 1 ? 'deck' : 'decks'}`}
      />

      {shownError && (
        <Alert variant="destructive" role="alert" className="mb-5">
          <AlertDescription>{shownError}</AlertDescription>
        </Alert>
      )}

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
              key={formKey}
              editingCard={editingCard}
              decks={deckNames}
              busy={busy}
              highlight={highlight}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </div>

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
                onClick={() => setSort((s) => (s === 'newest' ? 'oldest' : 'newest'))}
                aria-label={`Sort order: ${sort}. Press to switch`}
              >
                <ArrowDownUp /> {sort === 'newest' ? 'Newest first' : 'Oldest first'}
              </Button>
            </div>
            <DeckFilter decks={decks} value={activeDeck} onDeckChange={handleDeckChange} totalCount={cards.length} />

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
              </div>
            ) : cards.length === 0 ? (
              <EmptyState title="Your desk is empty." description="Write your first card above. A question on the front, the answer on the back." />
            ) : visible.length === 0 ? (
              <EmptyState title="No cards match." description="Try a different search, or pick another deck." />
            ) : (
              <CardList cards={visible} editingId={editingId} busy={busy} onEdit={handleEdit} onDelete={setDeleteTarget} />
            )}
          </section>
        </TabsContent>

        <TabsContent value="study">
          {loading ? (
            <Skeleton className="mx-auto h-72 max-w-xl rounded-xl" />
          ) : (
            <StudyTab cards={cards} deck={activeDeck} onDeckChange={handleDeckChange} />
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this card?</AlertDialogTitle>
            <AlertDialogDescription>
              This can&apos;t be undone.
              {deleteTarget && <span className="mt-2 block truncate font-medium text-foreground">{deleteTarget.title}</span>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep card</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                handleDelete()
              }}
              disabled={busy}
              className="bg-destructive text-white hover:bg-destructive/90 dark:text-background"
            >
              Delete card
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
