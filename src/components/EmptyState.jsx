import { NotebookPen } from 'lucide-react'

export default function EmptyState({ title = 'No notes yet', description = 'Create your first note using the form above.' }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <NotebookPen className="size-5" />
      </span>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
