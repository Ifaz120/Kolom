import { motion } from 'motion/react'

export default function ScoreRing({ known, total, size = 176 }) {
  const stroke = 12
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const ratio = total ? known / total : 0
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`${known} of ${total} known first time`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--success)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - ratio) }}
          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-semibold tabular-nums">
          {known}
          <span className="text-2xl text-muted-foreground">/{total}</span>
        </span>
        <span className="text-sm text-muted-foreground">known first time</span>
      </div>
    </div>
  )
}
