import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

const ALL = '__all__'

export default function StudySetup({ decks, totalCount, deck, shuffleOn, availableCount, onDeckChange, onShuffleChange, onStart }) {
  const empty = availableCount === 0
  return (
    <div className="index-card index-card--pad mx-auto max-w-xl space-y-6 p-6 pr-6 sm:p-8 sm:[--pad:1.75rem]">
      <div>
        <h2 tabIndex={-1} className="text-2xl font-semibold outline-none">Ready when you are</h2>
        <p className="mt-1 text-muted-foreground">Pick a deck. Flip each card, then say whether you knew it.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="study-deck">Deck</Label>
        <Select value={deck || ALL} onValueChange={(v) => onDeckChange(v === ALL ? '' : v)}>
          <SelectTrigger id="study-deck" className="bg-card/70">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All cards ({totalCount})</SelectItem>
            {decks.map((d) => (
              <SelectItem key={d.name} value={d.name}>
                {d.name} ({d.cards.length})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border bg-card/70 px-4 py-3">
        <Label htmlFor="study-shuffle" className="flex-col items-start gap-0.5">
          <span>Shuffle</span>
          <span className="text-sm font-normal text-muted-foreground">Mix up the order each session.</span>
        </Label>
        <Switch id="study-shuffle" checked={shuffleOn} onCheckedChange={onShuffleChange} />
      </div>

      <div className="space-y-2">
        <Button size="lg" className="w-full text-sm" disabled={empty} onClick={onStart}>
          <Play /> Start session{!empty && ` · ${availableCount} ${availableCount === 1 ? 'card' : 'cards'}`}
        </Button>
        {empty && <p className="text-center text-sm text-muted-foreground">This deck has no cards yet. Add some in the Manage tab first.</p>}
      </div>
    </div>
  )
}
