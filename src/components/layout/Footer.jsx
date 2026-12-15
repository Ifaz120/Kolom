import Logo from '@/components/layout/Logo'

export default function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <div className="text-sm text-muted-foreground sm:text-right">
          <p>Built by Iftekhar Ahmed Ifaz (C253091)</p>
          <p>CSE-2340 Software Development I · IIUC · {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  )
}
