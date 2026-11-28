import type { Lang } from './content'

// The people of Paper Lantern Studio. A lesson line written as  > **Hana:** text
// becomes a speech bubble with this person's avatar. New people join as the studio grows.

type Hair = 'long' | 'short' | 'bun' | 'curly'

export interface Character {
  name: string
  from: Record<Lang, string>
  role: Record<Lang, string>
  color: string // bubble accent and avatar background
  shirt: string
  skin: string
  hair: string
  style: Hair
  beard?: boolean
}

export const characters: Record<string, Character> = {
  Emre: {
    name: 'Emre Aksoy',
    from: { en: 'Türkiye', tr: 'Türkiye' },
    role: { en: 'Programmer · founder', tr: 'Programcı · kurucu' },
    color: '#f59e0b',
    shirt: '#fbbf24',
    skin: '#e3b48a',
    hair: '#1c1410',
    style: 'short',
    beard: true,
  },
  Marek: {
    name: 'Marek Nowak',
    from: { en: 'Poland', tr: 'Polonya' },
    role: { en: 'Game designer · founder', tr: 'Oyun tasarımcısı · kurucu' },
    color: '#38bdf8',
    shirt: '#7dd3fc',
    skin: '#f3d2b3',
    hair: '#8a5a2b',
    style: 'short',
  },
  Hana: {
    name: 'Hana Kim',
    from: { en: 'South Korea', tr: 'Güney Kore' },
    role: { en: 'Artist · founder', tr: 'Sanatçı · kurucu' },
    color: '#f472b6',
    shirt: '#f9a8d4',
    skin: '#f3d6b8',
    hair: '#141015',
    style: 'bun',
  },
  // Recurring department voices and one-off appearances. Who speaks when, and how, is in
  // CAST.md at the repository root — keep the two in sync. Everyone else exists only as data.
  Kenji: {
    name: 'Kenji Watanabe',
    from: { en: 'Japan', tr: 'Japonya' },
    role: { en: 'Programmer', tr: 'Programcı' },
    color: '#34d399',
    shirt: '#6ee7b7',
    skin: '#f0cfa8',
    hair: '#111827',
    style: 'short',
  },
  Priya: {
    name: 'Priya Raman',
    from: { en: 'India', tr: 'Hindistan' },
    role: { en: 'QA lead', tr: 'Test (QA) sorumlusu' },
    color: '#2dd4bf',
    shirt: '#5eead4',
    skin: '#a8714a',
    hair: '#0c0a09',
    style: 'bun',
  },
  Ingrid: {
    name: 'Ingrid Johansson',
    from: { en: 'Sweden', tr: 'İsveç' },
    role: { en: 'Accountant', tr: 'Muhasebeci' },
    color: '#c084fc',
    shirt: '#d8b4fe',
    skin: '#f8e1cf',
    hair: '#e8c37a',
    style: 'long',
  },
  Burak: {
    name: 'Burak Celik',
    from: { en: 'Türkiye', tr: 'Türkiye' },
    role: { en: 'Backend & database engineer', tr: 'Backend ve veritabanı mühendisi' },
    color: '#22d3ee',
    shirt: '#67e8f9',
    skin: '#d9a77c',
    hair: '#292524',
    style: 'short',
  },
  Zeynep: {
    name: 'Zeynep Sahin',
    from: { en: 'Türkiye', tr: 'Türkiye' },
    role: { en: 'Data analyst', tr: 'Veri analisti' },
    color: '#e879f9',
    shirt: '#f0abfc',
    skin: '#eec39a',
    hair: '#5b3a1e',
    style: 'long',
  },
  Omar: {
    name: 'Omar Haddad',
    from: { en: 'Jordan', tr: 'Ürdün' },
    role: { en: 'Accountant', tr: 'Muhasebeci' },
    color: '#fb923c',
    shirt: '#fdba74',
    skin: '#c58c5c',
    hair: '#1c1917',
    style: 'short',
  },
}

export function Avatar({ who, size = 40 }: { who: string; size?: number }) {
  const c = characters[who]
  if (!c) return null
  const clip = `avatar-${who}`
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label={c.name} className="shrink-0">
      <defs>
        <clipPath id={clip}>
          <circle cx="20" cy="20" r="20" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="40" height="40" fill={c.color} opacity="0.28" />
        <rect width="40" height="40" fill="#1c1917" opacity="0.55" />
        {c.style === 'long' && <path d="M10.5 17c0-6.5 4-10 9.5-10s9.5 3.5 9.5 10v13h-19z" fill={c.hair} />}
        <ellipse cx="20" cy="40" rx="14" ry="10" fill={c.shirt} />
        <rect x="17" y="23" width="6" height="6" rx="2" fill={c.skin} />
        <circle cx="20" cy="17.5" r="7.5" fill={c.skin} />
        {c.style === 'bun' && <circle cx="20" cy="8" r="4" fill={c.hair} />}
        {c.style === 'curly' ? (
          <g fill={c.hair}>
            <circle cx="14.5" cy="13" r="3.2" />
            <circle cx="18.5" cy="10.5" r="3.4" />
            <circle cx="22.5" cy="10.5" r="3.4" />
            <circle cx="26" cy="13" r="3.2" />
          </g>
        ) : (
          <path d="M12.4 16.5a7.6 7.6 0 0 1 15.2 0c-2.3-2.6-5-3.7-7.6-3.7s-5.3 1.1-7.6 3.7z" fill={c.hair} />
        )}
        {c.beard && <path d="M12.6 18.5c.4 5.3 3.6 8 7.4 8s7-2.7 7.4-8c-1 2.2-2.4 3.2-3.6 3.2-1.1-1.2-2.4-1.7-3.8-1.7s-2.7.5-3.8 1.7c-1.2 0-2.6-1-3.6-3.2z" fill={c.hair} opacity="0.92" />}
        <circle cx="17.3" cy="18" r="0.9" fill="#292524" />
        <circle cx="22.7" cy="18" r="0.9" fill="#292524" />
        <path d="M17.6 21.2c1.4 1.1 3.4 1.1 4.8 0" stroke="#7c2d12" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="20" cy="20" r="19.4" fill="none" stroke={c.color} strokeOpacity="0.7" strokeWidth="1.2" />
    </svg>
  )
}
