import { NotebookIllustration } from '@/components/common/Illustrations'

export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-input/60 px-6 py-12 text-center">
      <NotebookIllustration className="mb-4 w-44 text-primary/70" />
      <h2 className="text-h3 font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
