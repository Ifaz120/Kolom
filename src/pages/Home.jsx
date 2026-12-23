import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { BookOpen, Layers, Lock, PencilLine, ShieldCheck, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import HeroCardStack from '@/components/common/HeroCardStack'
import { useAuth } from '@/context/AuthContext'
import { usePageTitle } from '@/lib/usePageTitle'

const STEPS = [
  { icon: PencilLine, title: 'Write cards', text: 'Put a question on the front and the answer on the back, in your own words.' },
  { icon: Layers, title: 'Organise into decks', text: 'Keep each subject in its own deck: CSE-2340, DSA, Viva Prep.' },
  { icon: BookOpen, title: 'Flip and study', text: 'Flip through a deck, mark what you knew, and retry what you missed.' },
]

const FEATURES = [
  { icon: ShieldCheck, title: 'Verified accounts', text: 'Sign up with any email. You confirm it once, before your desk opens.' },
  { icon: Lock, title: 'Private by design', text: 'Security rules tie every card to its owner. Nobody else can open your desk.' },
  { icon: BookOpen, title: 'Study mode with flip cards', text: 'Full-screen cards, keyboard shortcuts, and a second pass on the ones you missed.' },
  { icon: Smartphone, title: 'Works on any device', text: 'Revise on a laptop in the library or a phone on the bus. Light and dark themes included.' },
]

export default function Home() {
  const { user, loading } = useAuth()
  usePageTitle()
  return (
    <div className="space-y-20 sm:space-y-28">
      {/* Hero */}
      <section className="relative grid items-center gap-12 pt-4 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative"
        >
          <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            Write it once. Remember it for the exam.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
            Kolom is a private flashcard desk for university students. Sign in with any email.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {loading ? (
              <div className="h-12" aria-hidden="true" />
            ) : user ? (
              <Button asChild size="lg" className="text-base">
                <Link to="/dashboard">Open your desk</Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="text-base">
                  <Link to="/register">Start writing cards</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="text-base">
                  <Link to="/login">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="relative px-6 pb-6 sm:px-4"
        >
          <HeroCardStack />
          <p lang="bn" className="mt-10 text-center font-bangla text-6xl leading-none font-medium text-margin sm:text-7xl" aria-label="Kolom, Bangla for pen">
            কলম
          </p>
        </motion.div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-title">
        <h2 id="how-title" className="text-3xl font-semibold sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative border-t-2 border-foreground/80 pt-5">
              <span className="font-display text-5xl font-semibold text-margin/80" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-2 flex items-center gap-2 text-xl font-semibold">
                <Icon className="size-5 text-primary" aria-hidden="true" /> {title}
              </h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section aria-labelledby="features-title">
        <h2 id="features-title" className="text-3xl font-semibold sm:text-4xl">Made for the way you actually revise</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="hover-lift gap-3 py-6">
              <CardContent className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Why Kolom */}
      <section aria-labelledby="why-title" className="overflow-hidden rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-12 sm:py-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-12">
          <p lang="bn" className="font-bangla text-7xl font-medium sm:text-8xl" aria-hidden="true">কলম</p>
          <div>
            <h2 id="why-title" className="text-2xl font-semibold sm:text-3xl">Why “Kolom”?</h2>
            <p className="mt-3 max-w-xl text-lg opacity-90">
              Kolom means “pen” in Bangla. Before apps, we wrote our revision notes with a kolom, and the writing is
              what made them stick. This is that desk, kept on a screen.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
