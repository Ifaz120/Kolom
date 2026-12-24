import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useIsPresent } from 'motion/react'
import { toast } from 'sonner'
import { BookOpen, PencilLine } from 'lucide-react'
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
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CardForm from '@/components/cards/CardForm'
import CardList from '@/components/cards/CardList'
import CardToolbar from '@/components/cards/CardToolbar'
import EmptyState from '@/components/common/EmptyState'
import LoadError from '@/components/common/LoadError'
import PageHeading from '@/components/common/PageHeading'
import StudyTab from '@/components/study/StudyTab'
import { useAuth } from '@/context/AuthContext'
import { defaultDeck, draftFromCard, emptyDraft, isDirty } from '@/lib/cardDraft'
import { createCard, deleteCard, friendlyFirestoreError, updateCard } from '@/lib/cardsService'
import { focusIfLost } from '@/lib/focus'
import { useFocusMode } from '@/lib/focusMode'
import { initialSession, sessionProgress, studyReducer } from '@/lib/studySession'
import { useCards } from '@/lib/useCards'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn, createdMillis, deckOf, groupByDeck } from '@/lib/utils'

const SLOW_MS = 6000 // a write this old is probably waiting for the connection
const SLOW_MESSAGE =
  "Still saving. Your connection looks slow, but this will finish as soon as it can. Keep this page open. There's no need to save again."
const QUESTION_FIELD = 'card-title'

export default function Notes() {
  const { user } = useAuth()
  const { cards, status, error: loadError, loadNotes } = useCards(user.uid)
  usePageTitle('My Cards')
  const [currentParams, setSearchParams] = useSearchParams()
  // While this page fades out the address already belongs to the next one. Keep our own until it is
  // gone, or every deck flashes past on the way out.
  const isPresent = useIsPresent()
  const [searchParams, setOwnParams] = useState(currentParams)
  if (isPresent && searchParams !== currentParams) setOwnParams(currentParams)

  // Active tab and deck live in the URL (?tab=manage|study&deck=Name).
  const tab = searchParams.get('tab') === 'study' ? 'study' : 'manage'
  const deck = searchParams.get('deck') ?? ''

  const [editingId, setEditingId] = useState(null)
  // Two drafts, so editing a card never costs the new one being written.
  const [newDraft, setNewDraft] = useState(emptyDraft)
  const [editDraft, setEditDraft] = useState(emptyDraft)
  const [lastDeck, setLastDeck] = useState('')
  const [lastEdited, setLastEdited] = useState(null)
  const [discard, setDiscard] = useState(null) // unsaved edit to confirm: { next: card to edit, or null }
  const [highlight, setHighlight] = useState(false)
  // Wide screens keep the form beside the list. On smaller ones it opens in a sheet.
  const wide = useMediaQuery('(min-width: 64rem)')
  const [writing, setWriting] = useState(false) // the sheet is open for a new card
  const [busy, setBusy] = useState(false) // until the write is done and the list is fresh
  const [locked, setLocked] = useState(false) // until the write is done
  const [slow, setSlow] = useState(false)
  const [error, setError] = useState(null) // { from: 'form' | 'delete', message }
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const highlightTimer = useRef(null)
  const focusNext = useRef(null) // element to focus once the next render is on screen

  const [session, dispatch] = useReducer(studyReducer, initialSession)
  const [shuffleOn, setShuffleOn] = useState(true)
  useEffect(() => {
    if (status === 'ready') dispatch({ type: 'cardsChanged', ids: cards.map((c) => c.id) })
  }, [cards, status])

  const focusMode = tab === 'study' && status === 'ready' && session.phase !== 'setup'
  useFocusMode(focusMode)

  useEffect(() => {
    const next = focusNext.current
    if (!next || busy) return
    focusNext.current = null
    if (next.edit) focusIfLost(document.querySelector(`[data-edit="${next.edit}"]`))
    else focusQuestion()
  })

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

  const sheetOpen = !wide && (writing || Boolean(editingCard))
  const editIsDirty = Boolean(editingCard) && isDirty(editDraft, editingCard)

  function openEdit(card) {
    setEditingId(card.id)
    setLastEdited(card)
    setEditDraft(draftFromCard(card))
    showForm()
  }

  function focusQuestion() {
    const field = document.getElementById(QUESTION_FIELD)
    field?.focus({ preventScroll: true })
    field?.setSelectionRange(field.value.length, field.value.length) // ready to add to it
    return Boolean(field)
  }

  // Beside the list the form is always in view, so point at it. The sheet focuses itself.
  function showForm() {
    if (!wide) return
    focusNext.current = { form: true }
    setHighlight(true)
    clearTimeout(highlightTimer.current)
    highlightTimer.current = setTimeout(() => setHighlight(false), 1400)
  }

  function handleWrite() {
    if (wide) return showForm()
    setLastEdited(null)
    setWriting(true)
  }

  function handleSheetChange(open) {
    if (open) return
    if (editingCard) handleCancel()
    else setWriting(false)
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

  // Runs one write and says whether it worked. A slow one is never reported as failed: Firestore
  // still sends it later, so trying again would create a duplicate.
  async function save(from, write) {
    setBusy(true)
    setLocked(true)
    setError(null)
    const timer = setTimeout(() => setSlow(true), SLOW_MS)
    const written = () => {
      clearTimeout(timer)
      setSlow(false)
      setLocked(false)
    }
    try {
      await write()
      written()
      return true
    } catch (err) {
      const message = friendlyFirestoreError(err)
      setError({ from, message })
      if (from === 'delete') toast.error(message)
      return false
    } finally {
      written()
    }
  }

  // Not awaited by the form, so the next question can be typed while the list refreshes.
  async function refresh() {
    await loadNotes()
    setBusy(false)
  }

  async function handleSubmit(values) {
    if (!wide && !sheetOpen) return false // Ctrl+Enter while the sheet is sliding away
    const id = editingId
    // On a phone the sheet covers the bottom of the screen, where toasts normally appear.
    const place = wide ? undefined : { position: 'top-center' }
    const saved = await save('form', async () => {
      if (id) {
        await updateCard(id, values)
        focusNext.current = { edit: id }
        setEditingId(null)
        toast.success('Card updated', place)
      } else {
        await createCard(values)
        setNewDraft(emptyDraft)
        setLastDeck(values.deck.trim())
        toast.success('Card added', place)
      }
    })
    if (saved) refresh()
    else setBusy(false)
    return saved
  }

  async function handleDelete() {
    const target = deleteTarget
    if (!target) return
    const deleted = await save('delete', async () => {
      await deleteCard(target.id)
      if (editingId === target.id) setEditingId(null)
      toast.success('Card deleted')
    })
    if (deleted) await refresh()
    else setBusy(false)
    setDeleteTarget(null)
  }

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
  const summary = {
    loading: 'Loading your cards…',
    error: 'Your cards could not be loaded.',
    ready: `${plural(cards.length, 'card')} in ${plural(decks.length, 'deck')}`,
  }[status]

  const paused = session.phase === 'session' ? sessionProgress(session) : null
  const hasDraft = Boolean(newDraft.title.trim() || newDraft.content.trim())

  // The sheet still shows the edited card while it slides away, instead of flashing an empty form.
  const formCard = editingCard ?? (wide || writing ? null : lastEdited)

  const form = (props) => (
    <CardForm
      key={formCard?.id ?? 'new'}
      editing={Boolean(formCard)}
      draft={formCard ? editDraft : newDraft}
      onDraftChange={(change) => (formCard ? setEditDraft : setNewDraft)((d) => ({ ...d, ...change }))}
      fallbackDeck={formCard?.deck ?? defaultDeck({ lastDeck, activeDeck })}
      decks={deckNames}
      busy={busy}
      locked={locked}
      message={error?.from === 'form' ? error.message : ''}
      notice={slow && !deleteTarget ? SLOW_MESSAGE : ''}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      {...props}
    />
  )

  return (
    <div>
      <Tabs value={tab} onValueChange={handleTabChange} className="gap-0">
        {!focusMode && (
          <PageHeading
            title="My Cards"
            description={summary}
            action={
              <TabsList className="w-full sm:w-fit">
                <TabsTrigger value="manage" className="sm:min-w-32">
                  <PencilLine /> Manage
                </TabsTrigger>
                <TabsTrigger value="study" className="sm:min-w-32">
                  <BookOpen /> Study
                  {paused && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground tabular-nums">
                      {paused.done}/{paused.total}
                      <span className="sr-only"> done, session paused</span>
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            }
          />
        )}

        {!focusMode && (
          <div className="mb-5 space-y-3 empty:hidden">
            {error?.from === 'delete' && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error.message}</AlertDescription>
              </Alert>
            )}
            {status === 'ready' && loadError && <LoadError stale message={loadError} onRetry={loadNotes} />}
          </div>
        )}

        <TabsContent value="manage" className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[24rem_minmax(0,1fr)]">
          {wide && (
            <aside
              aria-label="Card form"
              className={cn(
                'surface sticky top-22 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain p-5 transition-shadow duration-300',
                highlight && 'ring-2 ring-primary',
              )}
            >
              {form({ compact: true })}
            </aside>
          )}

          {status === 'error' ? (
            <LoadError message={loadError} onRetry={loadNotes} />
          ) : (
            <section aria-label="Your cards" className="min-w-0 space-y-5">
              {status === 'loading' && (
                <>
                  <Skeleton className="h-28 rounded-xl" />
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-40 rounded-paper" />)}
                  </div>
                </>
              )}
              {status === 'ready' && cards.length === 0 && (
                <EmptyState
                  title="Your desk is empty."
                  description="A question on the front, the answer on the back. That is one card."
                  action={
                    <Button size="lg" onClick={handleWrite}>
                      <PencilLine /> Write your first card
                    </Button>
                  }
                />
              )}
              {status === 'ready' && cards.length > 0 && (
                <>
                  <h2 className="sr-only">Your cards</h2>
                  <CardToolbar
                    search={search}
                    onSearchChange={setSearch}
                    sort={sort}
                    onSortChange={setSort}
                    decks={decks}
                    deck={activeDeck}
                    onDeckChange={handleDeckChange}
                    totalCount={cards.length}
                  />
                  <p role="status" className={search.trim() && visible.length ? 'px-1 text-sm text-muted-foreground' : 'sr-only'}>
                    {search.trim() && `${plural(visible.length, 'card')} found`}
                  </p>
                  {visible.length === 0 ? (
                    <EmptyState
                      title="No cards match."
                      description="Try a different search, or look in every deck."
                      action={
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSearch('')
                            handleDeckChange('')
                          }}
                        >
                          Show all cards
                        </Button>
                      }
                    />
                  ) : (
                    <CardList cards={visible} allCards={cards} editingId={editingId} busy={busy} onEdit={handleEdit} onDelete={setDeleteTarget} />
                  )}
                  {!wide && (
                    <div className="pointer-events-none sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-end">
                      <Button size="lg" className="pointer-events-auto shadow-float" onClick={handleWrite}>
                        <PencilLine /> {hasDraft ? 'Continue your card' : 'Write a card'}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {!wide && (
            <Sheet open={sheetOpen} onOpenChange={handleSheetChange}>
              <SheetContent
                side="bottom"
                aria-describedby={undefined}
                className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-xl"
                onOpenAutoFocus={(e) => {
                  e.preventDefault()
                  focusQuestion()
                }}
                onInteractOutside={(e) => {
                  if (e.target.closest?.('[data-sonner-toaster]')) e.preventDefault()
                }}
              >
                {form({ heading: SheetTitle })}
              </SheetContent>
            </Sheet>
          )}
        </TabsContent>

        <TabsContent value="study" aria-label={focusMode ? 'Study session' : undefined}>
          {status === 'loading' && <Skeleton className="mx-auto h-80 max-w-xl rounded-xl" />}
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
              onManage={() => handleTabChange('manage')}
            />
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={Boolean(discard)} onOpenChange={(open) => !open && setDiscard(null)}>
        <AlertDialogContent
          onCloseAutoFocus={(e) => {
            if ((wide || editingCard) && focusQuestion()) e.preventDefault()
          }}
        >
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
