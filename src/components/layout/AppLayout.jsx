import { AnimatePresence, motion } from 'motion/react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ScrollKeeper from '@/components/layout/ScrollKeeper'
import PaperBackground from '@/components/common/PaperBackground'

export default function AppLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const isBack = useNavigationType() === 'POP'

  return (
    <div className="flex min-h-dvh flex-col">
      <PaperBackground />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <ScrollKeeper entry={location.key} isBack={isBack} />
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}
