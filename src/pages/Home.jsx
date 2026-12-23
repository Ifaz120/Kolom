import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import HeroCardStack from '@/components/common/HeroCardStack'
import InkStroke from '@/components/common/InkStroke'
import CardStory from '@/components/home/CardStory'
import { useAuth } from '@/context/AuthContext'
import { usePageTitle } from '@/lib/usePageTitle'

const PROMISES = [
  { title: 'Only you can read your cards.', text: 'Every card is tied to your account. No other student can open it.' },
  { title: 'Any email will do.', text: 'Use your university address or a personal one. You confirm it once, then your desk opens.' },
]

// The one main button. Its space is kept while we find out who is here, so nothing jumps.
function MainAction({ user, loading }) {
  if (loading) return <div className="h-12" aria-hidden="true" />
  return (
    <Button asChild size="lg">
      <Link to={user ? '/dashboard' : '/register'}>{user ? 'Open your desk' : 'Start writing cards'}</Link>
    </Button>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  usePageTitle()
  return (
    <div className="space-y-section">
      {/* The page itself fades in. After that only the ink moves, and then the card, once. */}
      <section className="grid grid-cols-1 items-center gap-14 pt-2 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
        <div>
          <h1 className="text-display font-semibold">
            Write it once. Remember&nbsp;it{' '}
            <span className="relative inline-block whitespace-nowrap">
              for the exam.
              <InkStroke delay={0.3} className="absolute top-full left-0 -mt-[0.06em] w-full" />
            </span>
          </h1>
          <p className="mt-12 max-w-xl text-lg text-muted-foreground sm:mt-16 sm:text-xl">
            Kolom is a private flashcard desk for university students. Sign in with any email.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <MainAction user={user} loading={loading} />
            {!user && !loading && (
              <Button asChild size="lg" variant="ghost" className="px-4 sm:px-6">
                <Link to="/login">Sign in</Link>
              </Button>
            )}
          </div>
        </div>
        <div className="pr-7 pb-6 pl-1 sm:px-4">
          <HeroCardStack />
        </div>
      </section>

      <CardStory />

      <section aria-label="Your account" className="grid gap-10 md:grid-cols-2 md:gap-12">
        {PROMISES.map(({ title, text }) => (
          <div key={title} className="border-t border-foreground/25 pt-6">
            <h2 className="text-h2 font-semibold">{title}</h2>
            <p className="mt-2 max-w-md text-lg text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="why-title" className="ink-pool grid gap-8 px-6 py-10 sm:px-12 sm:py-16 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-16">
        <p lang="bn" className="font-bangla text-8xl leading-tight font-medium sm:text-9xl" aria-hidden="true">কলম</p>
        <div>
          <h2 id="why-title" className="text-h2 font-semibold">Why “Kolom”?</h2>
          <p className="mt-3 mb-7 max-w-xl text-lg">
            Kolom means “pen” in Bangla. Before apps, we wrote our revision notes with a kolom, and the writing is
            what made them stick. This is that desk, kept on a screen.
          </p>
          <MainAction user={user} loading={loading} />
        </div>
      </section>
    </div>
  )
}
