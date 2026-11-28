// A small paper lantern. Lit (warm, glowing) or unlit (an outline).
// Used in the logo, and to mark the days a learner has completed.

export function Lantern({ lit = true, size = 20, className = '' }: { lit?: boolean; size?: number; className?: string }) {
  const id = lit ? 'lantern-lit' : 'lantern-off'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={`${lit ? 'lantern-glow' : ''} ${className}`}>
      {lit && (
        <defs>
          <radialGradient id={id} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fff1c9" />
            <stop offset="55%" stopColor="#f8b740" />
            <stop offset="100%" stopColor="#d9800b" />
          </radialGradient>
        </defs>
      )}
      <line x1="12" y1="0.5" x2="12" y2="3" stroke={lit ? '#b96a07' : '#57534e'} strokeWidth="1.2" />
      <rect x="8.5" y="3" width="7" height="2" rx="0.8" fill={lit ? '#7c4a05' : '#44403c'} />
      <ellipse cx="12" cy="11.9" rx="7" ry="7" fill={lit ? `url(#${id})` : 'none'} stroke={lit ? '#b96a07' : '#57534e'} strokeWidth="1.1" />
      <g fill="none" stroke={lit ? 'rgba(124,74,5,0.55)' : '#57534e'} strokeWidth="0.9">
        <path d="M12 5v13.8" />
        <path d="M8.6 5.9c-1.7 3.6-1.7 8.4 0 12" />
        <path d="M15.4 5.9c1.7 3.6 1.7 8.4 0 12" />
      </g>
      <rect x="9" y="18.4" width="6" height="1.8" rx="0.7" fill={lit ? '#7c4a05' : '#44403c'} />
      <line x1="12" y1="20.2" x2="12" y2="23.5" stroke={lit ? '#df8a0c' : '#57534e'} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
