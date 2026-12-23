import { Check, Eye, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function StudyControls({ isFlipped, onFlip, onKnown, onReview }) {
  if (!isFlipped) {
    return (
      <Button size="lg" className="h-14 w-full short:h-12 short:flex-1" onClick={onFlip}>
        <Eye /> Show answer
      </Button>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-3 short:flex-1 short:*:h-12">
      <Button
        size="lg"
        variant="outline"
        className="h-14 border-margin/60 text-margin hover:border-margin hover:bg-margin/10 hover:text-margin active:bg-margin/20"
        onClick={onReview}
      >
        <RotateCcw /> Review again
      </Button>
      <Button size="lg" variant="success" className="h-14" onClick={onKnown}>
        <Check /> Got it
      </Button>
    </div>
  )
}
