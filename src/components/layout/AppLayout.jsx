import { Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ScrollKeeper from '@/components/layout/ScrollKeeper'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import FullPageLoader from '@/components/common/FullPageLoader'
import PaperBackground from '@/components/common/PaperBackground'
import { FocusModeProvider } from '@/lib/focusMode'
import { easeOut, settle } from '@/lib/motion'

export default function AppLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const isBack = useNavigationType() === 'POP'
  const [focusMode, setFocusMode] = useState(false) // a study session has the whole screen

  return (
    <div className="flex min-h-dvh flex-col">
      <PaperBackground />
      {!focusMode && (
        <>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <Navbar />
        </>
      )}
      <main id="main" className={focusMode ? 'flex-1' : 'mx-auto w-full max-w-page flex-1 px-4 py-8 sm:px-6 sm:py-12'}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: easeOut } }}
            transition={settle}
          >
            <ScrollKeeper entry={location.key} isBack={isBack} />
            {/* Inside the page wrapper, so both start fresh on every page and the navbar always works. */}
            <ErrorBoundary>
              <FocusModeProvider value={setFocusMode}>
                <Suspense fallback={<FullPageLoader label="Opening the page…" />}>{outlet}</Suspense>
              </FocusModeProvider>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
      {!focusMode && <Footer />}
    </div>
  )
}
