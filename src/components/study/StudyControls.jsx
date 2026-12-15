import { Check, Eye, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function StudyControls({ isFlipped, onFlip, onKnown, onReview }) {
  if (!isFlipped) {
    return (
      <Button size="lg" variant="secondary" className="h-14 w-full text-base" onClick={onFlip}>
        <Eye /> Show answer
      </Button>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        size="lg"
        variant="outline"
        className="h-14 border-margin/50 text-base text-margin hover:bg-margin/10 hover:text-margin"
        onClick={onReview}
      >
        <RotateCcw /> Review again
      </Button>
      <Button size="lg" className="h-14 bg-success text-base text-white hover:bg-success/90 dark:text-background" onClick={onKnown}>
        <Check /> Got it
      </Button>
    </div>
  )
}
