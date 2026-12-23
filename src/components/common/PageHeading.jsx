export default function PageHeading({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="flex items-center gap-3 text-3xl leading-tight font-semibold sm:text-4xl sm:leading-tight">
          <span className="size-2.5 shrink-0 rounded-full bg-margin" aria-hidden="true" />
          <span className="min-w-0 wrap-anywhere">{title}</span>
        </h1>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
