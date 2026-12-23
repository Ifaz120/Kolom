export default function SummaryCard({ label, value }) {
  return (
    <div className="surface min-w-0 px-5 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 truncate font-display text-h2 font-semibold tabular-nums">{value}</div>
    </div>
  )
}
