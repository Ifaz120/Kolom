import { Check, RotateCcw } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

// Counts finished cards out of a fixed total, so "Review again" never moves the bar back.
export default function StudyProgress({ done, total, percent, toRevisit }) {
  return (
    <div className="min-w-0 flex-1 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-sm tabular-nums">
        <p className="inline-flex items-center gap-1.5 font-medium">
          <Check className="size-4 text-success" aria-hidden="true" /> {done} of {total} done
        </p>
        {toRevisit > 0 && (
          <p className="inline-flex items-center gap-1.5 text-margin">
            <RotateCcw className="size-4" aria-hidden="true" /> {toRevisit} to revisit
          </p>
        )}
      </div>
      <Progress value={percent} aria-label="Session progress" />
    </div>
  )
}
