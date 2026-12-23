import Logo from '@/components/layout/Logo'

export default function Footer() {
  return (
    <footer className="mt-section border-t pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-page flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p className="text-[0.9375rem] text-muted-foreground">
          Built by{' '}
          <a
            href="https://github.com/Ifaz120"
            target="_blank"
            rel="noopener noreferrer"
            className="hit-area font-medium text-foreground underline decoration-margin/60 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Iftekhar Ahmed Ifaz
          </a>
          , {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  )
}
