import { Link } from 'react-router-dom'
import { ArrowRight, PencilLine, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import DeckTile from '@/components/cards/DeckTile'
import PaperStack from '@/components/cards/PaperStack'
import EmptyState from '@/components/common/EmptyState'
import LoadError from '@/components/common/LoadError'
import { useAuth } from '@/context/AuthContext'
import { useCards } from '@/lib/useCards'
import { usePageTitle } from '@/lib/usePageTitle'
import { createdMillis, deckOf, formatDate, greeting, groupByDeck, nameOf } from '@/lib/utils'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const deckLink = (tab, deck) => `/notes?tab=${tab}&deck=${encodeURIComponent(deck)}`

// The card written longest ago is the one most likely to be forgotten, so it goes on top of the pile.
function OldestCard({ card, count }) {
  const deck = deckOf(card)
  return (
    <PaperStack count={count} className="hidden md:block">
      <div className="index-card flex min-h-[17rem] flex-col [--line:2.5rem] [--margin-x:2.5rem] [--pad:1.25rem]">
        <h2 className="index-card--pad pt-4 pr-6 pb-1 font-sans text-sm text-muted-foreground">
          {count === 1 ? 'Your first card' : 'Your oldest card. Still know it?'}
        </h2>
        <div className="ruled index-card--pad flex-1 pr-6 [--ruled-top:0.25rem]">
          <p className="line-clamp-4 font-display text-2xl leading-(--line) wrap-anywhere">{card.title}</p>
        </div>
        <div className="index-card--pad flex items-center justify-between gap-4 py-3 pr-6">
          <span className="shrink-0 text-sm text-muted-foreground">{formatDate(card.createdAt)}</span>
          <Link
            to={deckLink('study', deck)}
            className="hit-area flex min-w-0 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
          >
            <span className="truncate">Study {deck}</span> <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PaperStack>
  )
}

function Numbers({ items }) {
  return (
    <dl aria-label="Summary" className="flex flex-wrap items-baseline gap-x-5 gap-y-2 sm:gap-x-10 border-y py-4">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-row-reverse items-baseline gap-2">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-display text-h3 font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Loading() {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[11.5rem] rounded-paper" />)}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { cards, status, error, loadNotes } = useCards(user.uid)
  usePageTitle('Dashboard')

  const name = nameOf(user)
  const decks = groupByDeck(cards)
  const weekAgo = Date.now() - WEEK_MS
  const addedThisWeek = cards.filter((c) => createdMillis(c) >= weekAgo).length
  const hasCards = status === 'ready' && cards.length > 0

  const lede = {
    loading: 'Opening your desk…',
    error: 'Your cards could not be loaded.',
    ready: !hasCards
      ? 'Your desk is ready for its first card.'
      : decks.length > 1
        ? 'Go through everything, or pick one deck below.'
        : 'Your cards are ready when you are.',
  }[status]

  return (
    <div className="space-y-12 sm:space-y-16">
      <header className="grid grid-cols-1 items-center gap-12 md:grid-cols-2 lg:gap-20">
        <div className="min-w-0">
          <h1 className="text-h1 font-semibold wrap-anywhere">
            {greeting()}
            {name && `, ${name}`}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">{lede}</p>
          {status === 'loading' && <Skeleton className="mt-7 h-14 w-full rounded-lg sm:w-56" />}
          {hasCards && (
            <div className="mt-7 flex flex-col gap-3 sm:max-md:flex-row lg:flex-row">
              <Button asChild size="lg" className="h-14 px-7">
                <Link to="/notes?tab=study">
                  <Play /> {cards.length === 1 ? 'Study your card' : `Study all ${cards.length} cards`}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 px-6">
                <Link to="/notes?tab=manage">
                  <PencilLine /> Write a card
                </Link>
              </Button>
            </div>
          )}
        </div>
        {status === 'loading' && <Skeleton className="hidden h-[17rem] rounded-paper md:block" />}
        {hasCards && <OldestCard card={cards.at(-1)} count={cards.length} />}
      </header>

      {status === 'error' && <LoadError message={error} onRetry={loadNotes} />}
      {status === 'ready' && error && <LoadError stale message={error} onRetry={loadNotes} />}
      {status === 'loading' && <Loading />}

      {status === 'ready' && !hasCards && (
        <EmptyState
          title="Your desk is empty."
          description="Write your first card. A question on the front, the answer on the back."
          action={
            <Button asChild size="lg">
              <Link to="/notes?tab=manage">
                <PencilLine /> Write your first card
              </Link>
            </Button>
          }
        />
      )}

      {hasCards && (
        <>
          <section aria-labelledby="decks-title">
            <h2 id="decks-title" className="mb-5 text-h2 font-semibold">Your decks</h2>
            <ul className="grid grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {decks.map((d) => (
                <li key={d.name} className="min-w-0">
                  <DeckTile name={d.name} count={d.cards.length} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recent-title">
            <Numbers
              items={[
                [cards.length === 1 ? 'card' : 'cards', cards.length],
                [decks.length === 1 ? 'deck' : 'decks', decks.length],
                ['added this week', addedThisWeek],
              ]}
            />
            <h2 id="recent-title" className="mt-10 mb-2 text-h3 font-semibold">Recently added</h2>
            <ul className="divide-y">
              {cards.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link
                    to={deckLink('manage', deckOf(c))}
                    className="group -mx-3 grid grid-cols-1 gap-x-8 gap-y-0.5 rounded-lg px-3 py-3 transition-colors hover:bg-accent sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:items-baseline"
                  >
                    <span className="line-clamp-2 text-lg leading-relaxed wrap-anywhere">{c.title}</span>
                    <span className="flex min-w-0 gap-1.5 text-sm text-muted-foreground sm:justify-end">
                      <span className="truncate">{deckOf(c)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatDate(c.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
