export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© {new Date().getFullYear()} Campus Workspace</p>
        <p>Built for IIUC · CSE-2340 Software Development I</p>
      </div>
    </footer>
  )
}
