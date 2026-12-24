import { appendices, days } from '../content'
import { useLang } from '../i18n'
import { useProgress } from '../progress'
import { Link, usePath } from '../router'
import { Lantern } from './Lantern'

// The list of all days and appendices: the sidebar on wide screens, the menu on phones.

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { lang, t } = useLang()
  const path = usePath()
  const { done } = useProgress()
  const weeks = [...new Set(days.map(d => d.week))].sort((a, b) => a - b)

  const item = (href: string, num: string, title: string, lit?: boolean) => {
    const current = path === href
    return (
      <li key={href}>
        <Link
          href={href}
          onClick={onNavigate}
          aria-current={current ? 'page' : undefined}
          className={`flex gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
            current ? 'bg-white/[0.07] text-stone-50' : 'text-stone-400 hover:bg-white/[0.03] hover:text-stone-100'
          }`}
        >
          {lit !== undefined && <Lantern lit={lit} size={16} className="mt-0.5 shrink-0" />}
          <span className="w-5 shrink-0 font-mono text-stone-500 tabular-nums">{num}</span>
          <span>{title}</span>
        </Link>
      </li>
    )
  }

  return (
    <nav aria-label={t.allDays} className="space-y-5">
      {weeks.map(week => (
        <div key={week}>
          <p className="mb-1.5 px-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500">
            {t.week} {week} · {t.weeks[week]}
          </p>
          <ul className="space-y-0.5">
            {days.filter(d => d.week === week).map(d => item(d.route, String(d.day).padStart(2, '0'), d.title[lang], done.has(d.day)))}
          </ul>
        </div>
      ))}
      {appendices.length > 0 && (
        <div>
          <p className="mb-1.5 px-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-stone-500">{t.appendix}</p>
          <ul className="space-y-0.5">
            {appendices.map(a => item(a.route, a.id.toUpperCase(), a.title[lang].replace(/^[^—]+—\s*/, '')))}
          </ul>
        </div>
      )}
    </nav>
  )
}
