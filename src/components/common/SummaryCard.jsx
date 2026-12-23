import { Card, CardContent } from '@/components/ui/card'

export default function SummaryCard({ label, value, icon: Icon }) {
  return (
    <Card className="gap-0 py-5">
      <CardContent className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="mt-1 truncate font-display text-3xl font-semibold">{value}</div>
        </div>
        {Icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="size-5" />
          </span>
        )}
      </CardContent>
    </Card>
  )
}
