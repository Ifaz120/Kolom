import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { BadgeCheck, CalendarPlus, Check, Copy, Layers, Library, Play, PencilLine } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import DeckTile from '@/components/cards/DeckTile'
import EmptyState from '@/components/common/EmptyState'
import LoadError from '@/components/common/LoadError'
import SummaryCard from '@/components/common/SummaryCard'
import { useAuth } from '@/context/AuthContext'
import { useCards } from '@/lib/useCards'
import { usePageTitle } from '@/lib/usePageTitle'
import { createdMillis, greeting, groupByDeck, localPart } from '@/lib/utils'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function providerLabel(user) {
  return user.providerData?.some((p) => p.providerId === 'google.com') ? 'Google' : 'Email'
}

function AccountCard({ user }) {
  const [copied, setCopied] = useState(false)
  const uid = user.uid
  const shortUid = uid.length > 14 ? `${uid.slice(0, 6)}…${uid.slice(-4)}` : uid

  async function copyUid() {
    try {
      await navigator.clipboard.writeText(uid)
      setCopied(true)
      toast.success('User ID copied')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy. Select the ID and copy it manually.')
    }
  }

  const rows = [
    ['Email', <span key="e" className="break-all">{user.email}</span>],
    [
      'User ID',
      <span key="u" className="inline-flex items-center gap-1">
        <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{shortUid}</code>
        <Button variant="ghost" size="icon-sm" onClick={copyUid} aria-label="Copy user ID">
          {copied ? <Check className="text-success" /> : <Copy />}
        </Button>
      </span>,
    ],
    ['Provider', providerLabel(user)],
    [
      'Status',
      <Badge key="s" variant="secondary" className="gap-1 text-success">
        <BadgeCheck /> Verified
      </Badge>,
    ],
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-xl">Your account</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-y">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="min-w-0 text-right text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { cards, status, error, loadNotes } = useCards(user.uid)
  const loading = status === 'loading'
  usePageTitle('Dashboard')

  const decks = groupByDeck(cards)
  const weekAgo = Date.now() - WEEK_MS
  const addedThisWeek = cards.filter((c) => createdMillis(c) >= weekAgo).length
  const recent = cards.slice(0, 3)

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold sm:text-5xl">
            {greeting()}, <span className="break-all">{localPart(user.email)}</span> 👋
          </h1>
          <p className="mt-2 text-muted-foreground">
            {loading && 'Opening your desk…'}
            {status === 'error' && 'Your cards could not be loaded.'}
            {status === 'ready' && (cards.length ? 'Here is where your desk stands today.' : 'Your desk is ready for its first card.')}
          </p>
        </div>
        <Button asChild size="lg" className="h-14 px-8 text-base">
          <Link to="/notes?tab=study">
            <Play /> Start studying
          </Link>
        </Button>
      </header>

      {status === 'error' && <LoadError message={error} onRetry={loadNotes} />}
      {status === 'ready' && error && <LoadError stale message={error} onRetry={loadNotes} />}

      {status !== 'error' && (
        <section aria-label="Summary" className="grid grid-cols-2 gap-4 sm:grid-cols-3 max-sm:*:last:col-span-2">
          {loading ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[6.5rem] rounded-xl" />)
          ) : (
            <>
              <SummaryCard label="Total cards" value={cards.length} icon={Library} />
              <SummaryCard label="Decks" value={decks.length} icon={Layers} />
              <SummaryCard label="Added this week" value={addedThisWeek} icon={CalendarPlus} />
            </>
          )}
        </section>
      )}

      {status === 'error' ? null : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : cards.length === 0 ? (
        <EmptyState
          title="Your desk is empty."
          description="Write your first card. A question on the front, the answer on the back."
          action={
            <Button asChild size="lg" className="text-sm">
              <Link to="/notes?tab=manage">
                <PencilLine /> Write your first card
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <section aria-labelledby="decks-title">
            <h2 id="decks-title" className="mb-4 text-2xl font-semibold">Your decks</h2>
            <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {decks.map((d, i) => (
                <motion.div key={d.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.05 }}>
                  <DeckTile name={d.name} count={d.cards.length} />
                </motion.div>
              ))}
            </div>
          </section>

          <section aria-labelledby="recent-title">
            <h2 id="recent-title" className="mb-4 text-2xl font-semibold">Recently added</h2>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {recent.map((c) => (
                <li key={c.id} className="index-card index-card--pad flex min-h-24 items-center p-4 pr-4 [--margin-x:1.5rem]">
                  <p className="line-clamp-3 min-w-0 font-display wrap-anywhere text-lg leading-snug">{c.title}</p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section aria-label="Account">
        <AccountCard user={user} />
      </section>
    </div>
  )
}
