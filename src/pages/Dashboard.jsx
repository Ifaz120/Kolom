import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, FileText, KeyRound, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getUserNotes } from '@/lib/notesService'
import { formatNoteDate } from '@/lib/format'
import PageHeading from '@/components/PageHeading'
import SummaryCard from '@/components/SummaryCard'
import NoteList from '@/components/NoteList'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

function providerLabel(user) {
  const id = user.providerData?.[0]?.providerId
  if (id === 'google.com') return 'Google'
  if (id === 'password') return 'Email / Password'
  return id ?? 'Unknown'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotes = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setNotes(await getUserNotes(user.uid))
    } catch {
      setError('Could not load your notes. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user.uid])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const name = user.displayName || user.email.split('@')[0]
  const latest = notes[0]

  return (
    <div className="space-y-8">
      <PageHeading
        title={`Welcome, ${name}`}
        description={user.email}
        action={
          <Button asChild>
            <Link to="/notes">Manage notes</Link>
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>
            {error}{' '}
            <button className="font-medium underline" onClick={loadNotes}>Retry</button>
          </AlertDescription>
        </Alert>
      )}

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <SummaryCard label="Total notes" value={notes.length} icon={FileText} hint="Stored in Firestore" />
            <SummaryCard
              label="Latest note"
              value={latest ? formatNoteDate(latest.createdAt, { withTime: false }) : '—'}
              icon={CalendarClock}
              hint={latest ? latest.title : 'No notes yet'}
            />
            <SummaryCard label="Account status" value="Verified" icon={ShieldCheck} hint="Email verified" />
            <SummaryCard label="Sign-in provider" value={providerLabel(user)} icon={KeyRound} />
          </>
        )}
      </section>

      <section aria-label="Recent notes" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent notes</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/notes">View all</Link>
          </Button>
        </div>
        <NoteList notes={notes.slice(0, 3)} loading={loading} emptyDescription="Head to My Notes to write your first one." />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-[10rem_1fr]">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="break-all">{user.email}</dd>
            <Separator className="sm:col-span-2" />
            <dt className="text-muted-foreground">UID</dt>
            <dd className="break-all font-mono text-xs">{user.uid}</dd>
            <Separator className="sm:col-span-2" />
            <dt className="text-muted-foreground">Provider</dt>
            <dd>{providerLabel(user)}</dd>
            <Separator className="sm:col-span-2" />
            <dt className="text-muted-foreground">.ac.bd access</dt>
            <dd><Badge>Verified</Badge></dd>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
