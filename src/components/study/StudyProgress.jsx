import { Check, RotateCcw } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

export default function StudyProgress({ currentIndex, total, knownCount, reviewCount }) {
  const pct = total ? Math.round((currentIndex / total) * 100) : 0
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="font-medium">
          Card {Math.min(currentIndex + 1, total)} of {total}
        </p>
        <p className="flex items-center gap-3 text-muted-foreground">
          <span className="inline-flex items-center gap-1 text-success">
            <Check className="size-4" /> {knownCount}
          </span>
          <span className="inline-flex items-center gap-1 text-margin">
            <RotateCcw className="size-4" /> {reviewCount}
          </span>
        </p>
      </div>
      <Progress value={pct} aria-label="Session progress" />
    </div>
  )
}
