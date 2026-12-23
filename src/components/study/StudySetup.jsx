import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import PaperStack from '@/components/cards/PaperStack'

const ALL = '__all__'

export default function StudySetup({ decks, totalCount, deck, shuffleOn, availableCount, onDeckChange, onShuffleChange, onStart }) {
  const cardWord = availableCount === 1 ? 'card' : 'cards'
  return (
    <div className="grid grid-cols-1 items-center gap-12 pt-2 md:grid-cols-2 lg:gap-20">
      {/* The pile you are about to study. The form says the same in words. */}
      <PaperStack count={availableCount} className="hidden md:block">
        <div aria-hidden="true" className="index-card flex min-h-[19rem] flex-col [--line:3rem] [--margin-x:3rem] [--pad:1.5rem]">
          <p className="index-card--pad pt-5 pb-2 text-sm text-muted-foreground">Next on your desk</p>
          <div className="ruled index-card--pad flex-1 pr-6 [--ruled-top:0.25rem]">
            <p className="line-clamp-3 font-display text-[2rem] leading-(--line) font-semibold wrap-anywhere">{deck || 'All your cards'}</p>
            <p className="text-lg leading-(--line) text-muted-foreground">
              {availableCount} {cardWord}
            </p>
          </div>
        </div>
      </PaperStack>

      <div className="surface space-y-6 p-5 sm:p-8">
        <div>
          <h2 tabIndex={-1} className="text-h2 font-semibold outline-none">Ready when you are</h2>
          <p className="mt-1 text-muted-foreground">Pick a deck. Flip each card, then say whether you knew it.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="study-deck">Deck</Label>
          <Select value={deck || ALL} onValueChange={(v) => onDeckChange(v === ALL ? '' : v)}>
            <SelectTrigger id="study-deck">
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

        <div className="flex items-center justify-between gap-4 border-y py-4">
          <Label htmlFor="study-shuffle" className="flex-col items-start gap-0.5">
            <span>Shuffle</span>
            <span className="text-sm font-normal text-muted-foreground">Mix up the order each session.</span>
          </Label>
          <Switch id="study-shuffle" checked={shuffleOn} onCheckedChange={onShuffleChange} />
        </div>

        <Button size="lg" className="w-full" onClick={onStart}>
          <Play /> Start session · {availableCount} {cardWord}
        </Button>
      </div>
    </div>
  )
}
