import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { NibIllustration } from '@/components/common/Illustrations'

const QUOTES = [
  'A card written tonight is a mark earned in the exam hall.',
  'Short questions, honest answers, one more round.',
  'You remember what you wrote with your own hand.',
  'Revise a little every day and the night before gets quiet.',
]

export default function AuthSidePanel() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 6500)
    return () => clearInterval(id)
  }, [])

  return (
    <aside className="relative hidden overflow-hidden index-card p-10 [--margin-x:3.5rem] lg:flex lg:flex-col lg:justify-between">
      <div className="relative pl-[4.75rem]">
        <p lang="bn" className="font-bangla text-6xl leading-tight font-medium text-margin">কলম</p>
        <p className="mt-1 text-muted-foreground">the pen you revised with, before apps.</p>
      </div>
      <NibIllustration className="relative mx-auto my-6 h-64 text-primary" />
      <div className="ruled relative -mx-10 -mb-10 min-h-44 pr-10 pl-[7.25rem] [--line:2.5rem]">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="font-display text-2xl leading-(--line)"
          >
            {QUOTES[i]}
          </motion.blockquote>
        </AnimatePresence>
      </div>
    </aside>
  )
}
