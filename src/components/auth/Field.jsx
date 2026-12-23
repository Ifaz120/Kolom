import { useState } from 'react'
import { Check, CircleAlert, Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// A labelled input with its hint or error right below it. The error takes the place of the hint.
// `met` ticks the hint off, for a rule that is satisfied while typing.
export default function Field({ id, label, error, hint, met = false, className, ...props }) {
  const message = error || hint
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={Boolean(error)} aria-describedby={message ? `${id}-help` : undefined} className={className} {...props} />
      {message && (
        <p
          id={`${id}-help`}
          className={cn('flex items-start gap-1.5 text-sm', error ? 'font-medium text-destructive' : met ? 'text-success' : 'text-muted-foreground')}
        >
          {error && <CircleAlert className="mt-[0.2em] size-4 shrink-0" aria-hidden="true" />}
          {!error && met && <Check className="mt-[0.2em] size-4 shrink-0" aria-hidden="true" />}
          <span>{message}</span>
        </p>
      )}
    </div>
  )
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Field type={visible ? 'text' : 'password'} className="pr-12" {...props} />
      {/* Level with the input: below the label (0.875rem) and its gap (0.5rem). */}
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute top-[1.375rem] right-0 flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
        aria-label={`${visible ? 'Hide' : 'Show'} ${props.label.toLowerCase()}`}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}
