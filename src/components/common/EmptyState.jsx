import { NotebookIllustration } from '@/components/common/Illustrations'

export default function EmptyState({
  title = 'Your desk is empty.',
  description = 'Write your first card.',
  action,
  illustration: Illustration = NotebookIllustration,
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-input/60 px-6 py-12 text-center">
      <Illustration className="mb-4 w-44 text-primary/70" />
      <h3 className="text-h3 font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
