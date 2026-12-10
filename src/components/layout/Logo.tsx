import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

/** The awning mark: ink tile, red/white scalloped awning, a shop window. `dark` = for ink backgrounds. */
export function LogoMark({ size = 34, dark = false, className }: { size?: number; dark?: boolean; className?: string }) {
  const tile = dark ? 'var(--surface)' : 'var(--ink)'
  const mid = dark ? 'var(--ink)' : 'var(--surface)'
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" className={cn('shrink-0', className)}>
      <rect width="34" height="34" rx="9" fill={tile} />
      <path d="M6 9h22v4.5a3.67 3.67 0 0 1-7.33 0 3.67 3.67 0 0 1-7.34 0 3.67 3.67 0 0 1-7.33 0z" fill="var(--red)" />
      <path d="M13.33 9h7.34v4.5a3.67 3.67 0 0 1-7.34 0z" fill={mid} />
      <path d="M9 20h16v7H9z" fill="none" stroke={mid} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

interface LogoProps {
  dark?: boolean
  /** Mark size in px (27px word at 34). */
  size?: number
  /** Hide the word "pola" (mark only). */
  markOnly?: boolean
  /** Small mono suffix, e.g. "seller". */
  suffix?: string
  /** Render a link to the home page (default) or a plain span. */
  asLink?: boolean
  onClick?: () => void
  className?: string
}

export function Logo({ dark = false, size = 34, markOnly = false, suffix, asLink = true, onClick, className }: LogoProps) {
  const classes = cn(
    'inline-flex shrink-0 items-center gap-[9px] rounded-lg font-display font-extrabold tracking-[-0.04em]',
    dark ? 'text-white' : 'text-ink',
    className,
  )
  const body = (
    <>
      <LogoMark size={size} dark={dark} />
      {!markOnly && (
        <span style={{ fontSize: Math.round(size * 0.8) }} className="leading-none">
          pola
        </span>
      )}
      {suffix && <span className="mono-label -ml-[7px] self-center text-[10px] font-normal tracking-[.04em] text-night-muted">{suffix}</span>}
    </>
  )
  return asLink ? (
    <Link to="/" aria-label="Pola home" onClick={onClick} className={classes}>
      {body}
    </Link>
  ) : (
    <span className={classes}>{body}</span>
  )
}
