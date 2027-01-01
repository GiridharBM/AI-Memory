import type { ReactNode } from 'react'

import { Shelf } from '../layout/Shelf'

/** Page title block. `large` opens the reading room; `action` carries the page's primary control. */
export function PageHeader({
  title,
  subtitle,
  action,
  large = false,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  large?: boolean
}) {
  return (
    <div className={large ? 'room room-large' : 'room room-small'}>
      <div>
        <h1>{title}</h1>
        {subtitle ? <p className="mt-3 max-w-[46ch] text-lg leading-snug">{subtitle}</p> : null}
        {large && action ? <div className="mt-5">{action}</div> : null}
      </div>
      {large ? <Shelf /> : action}
    </div>
  )
}

/**
 * Dashboard metric tile.
 *
 * `value` accepts a pre-rendered node so a tile can show the literal
 * "Not available" treatment instead of a number PAM could not determine.
 */
export function MetricCard({
  value,
  label,
  hint,
  unavailable = false,
}: {
  value: ReactNode
  label: string
  hint: string
  unavailable?: boolean
}) {
  return (
    <article className="rounded-card bg-surface p-5">
      <p
        className={`font-display text-[2.75rem] font-bold leading-none tracking-tight ${
          unavailable ? 'text-text-faint' : 'text-text'
        }`}
      >
        {value}
      </p>
      <p className="mt-3 text-sm font-medium text-text-muted">{label}</p>
      <p className="mt-1 text-xs text-text-faint">{hint}</p>
    </article>
  )
}
