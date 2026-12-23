import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { ThemeProvider } from '@/context/ThemeContext'
import { AuthProvider } from '@/context/AuthContext'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import SetupMessage from '@/components/common/SetupMessage'
import { missingConfigKeys } from '@/firebase'
import App from '@/App'
import '@/index.css'

const root = createRoot(document.getElementById('root'))

if (missingConfigKeys.length > 0) root.render(<SetupMessage missing={missingConfigKeys} />)
else root.render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          {/* reducedMotion="user": slides/flips become instant when the OS asks for less motion */}
          <MotionConfig reducedMotion="user">
            <TooltipProvider>
              <ErrorBoundary>
                <App />
              </ErrorBoundary>
            </TooltipProvider>
          </MotionConfig>
          <Toaster />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
