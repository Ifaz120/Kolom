import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import PaperStack from '@/components/cards/PaperStack'
import RestingPen from '@/components/common/RestingPen'
import Stamp from '@/components/study/Stamp'
import { settle } from '@/lib/motion'
import { cn } from '@/lib/utils'

const DECK = 'Operating Systems'

// The same card in every scene, so the three pictures read as one story.
function StoryCard({ label, deck = DECK, className, children }) {
  return (
    <div className={cn('index-card [--line:2.25rem] [--margin-x:2.25rem]', className)}>
      <p className="index-card--pad flex justify-between gap-3 pt-3 pb-1.5 pr-4 text-sm text-muted-foreground">
        <span>{label}</span>
        <span>{deck}</span>
      </p>
      <div className="ruled index-card--pad h-[9.5rem] pr-4 [--ruled-top:0.25rem]">{children}</div>
    </div>
  )
}

function Question({ children }) {
  return (
    <p className="font-display text-[1.75rem] leading-(--line)">
      Deadlock <span lang="bn">কী?</span>
      {children}
    </p>
  )
}

function Writing() {
  return (
    <StoryCard label="Question" className="-rotate-2">
      <Question>
        <span className="relative">
          <RestingPen className="h-44 lg:h-36 xl:h-44" />
        </span>
      </Question>
    </StoryCard>
  )
}

// The card slides in behind the front card of the deck, and stays sticking out a little.
function Filing({ seen }) {
  return (
    <div className="relative isolate pt-24">
      <motion.div className="absolute inset-x-3 top-0 -z-10" initial={{ y: -36, rotate: 5 }} whileInView={{ y: 0, rotate: -2.5 }} viewport={seen} transition={{ ...settle, duration: 0.6, delay: 0.25 }}>
        <StoryCard label="Question" deck={null}>
          <Question />
        </StoryCard>
      </motion.div>
      <PaperStack count={12}>
        <div className="index-card [--margin-x:2.25rem]">
          <div className="ruled index-card--pad h-36 pr-4">
            <p className="font-display text-h3 leading-(--line) font-semibold">{DECK}</p>
            <p className="text-muted-foreground">12 cards</p>
          </div>
        </div>
      </PaperStack>
    </div>
  )
}

// Swiped to the right, the way it leaves the screen in a real session.
function Studying({ seen }) {
  return (
    <motion.div className="relative" initial={{ x: -10, rotate: 0 }} whileInView={{ x: 0, rotate: 3 }} viewport={seen} transition={{ ...settle, duration: 0.6, delay: 0.6 }}>
      <StoryCard label="Answer" className="border-primary/40">
        <p className="text-lg leading-(--line)">Two processes each hold what the other one needs, so neither can move.</p>
      </StoryCard>
      <Stamp className="top-auto right-5 -bottom-4 -rotate-6 text-success" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={seen} transition={{ duration: 0.2, delay: 0.8 }}>
        <Check /> Got it
      </Stamp>
    </motion.div>
  )
}

const SCENES = [
  { Scene: Writing, title: 'Write it', text: 'A question on the front, the answer on the back. In English, in Bangla, or in both.' },
  { Scene: Filing, title: 'File it', text: 'Each card goes in a deck, one for every subject, so revision starts already sorted.' },
  { Scene: Studying, title: 'Study it', text: 'Flip it and say whether you knew it. The ones you missed come back before you finish.' },
]

// One card from start to finish. The pictures only repeat what the text says, so screen readers skip them.
export default function CardStory() {
  return (
    <section aria-labelledby="story-title">
      <h2 id="story-title" className="text-h1 font-semibold">One card, start to finish</h2>
      {/* Clipped sideways, because the pen may reach past the edge of a small phone. */}
      <ol className="-mx-4 mt-10 grid grid-cols-1 gap-14 overflow-x-clip px-4 lg:mt-8 lg:grid-cols-3 lg:gap-10 xl:grid-cols-[1.1fr_0.85fr_1fr] xl:gap-14">
        {SCENES.map(({ Scene, title, text }) => (
          <li key={title} className="grid items-center gap-6 md:grid-cols-2 md:gap-12 lg:flex lg:flex-col lg:items-stretch lg:gap-10">
            <div aria-hidden="true" className="flex max-w-sm flex-col justify-end px-1 md:max-w-none lg:h-[17rem]">
              <Scene seen={{ once: true, amount: 0.6 }} />
            </div>
            <div>
              <h3 className="text-h2 font-semibold">{title}</h3>
              <p className="mt-2 max-w-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
