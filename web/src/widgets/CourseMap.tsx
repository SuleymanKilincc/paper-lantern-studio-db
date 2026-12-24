import { useState } from 'react'
import { days, roadmap } from '../content'
import { useLang } from '../i18n'
import { useProgress } from '../progress'
import { Link } from '../router'
import { Lantern } from '../components/Lantern'

// The whole course on one picture: a lantern per day, a row per week.
// A lit lantern is a day you finished; an outline is a day you have not; a faint one is not written yet.

const text = {
  en: { lit: 'finished', open: 'ready to study', soon: 'coming soon', crisis: 'Studio crisis', go: 'Open this day', pick: 'Hover or tap a lantern.', written: 'Written' },
  tr: { lit: 'bitirdin', open: 'çalışmaya hazır', soon: 'yakında', crisis: 'Stüdyo krizi', go: 'Bu günü aç', pick: 'Bir fenerin üzerine gel ya da dokun.', written: 'Yazıldı' },
}

// The studio in each week: an idea, a founding, the first games, reports and managers, the launch.
const weekIcon: Record<number, string> = { 0: '💡', 1: '🏢', 2: '🎮', 3: '📊', 4: '🚀' }

export function CourseMap() {
  const { lang, t } = useLang()
  const c = text[lang]
  const { done } = useProgress()
  const written = new Set(days.map(d => d.day))
  const [sel, setSel] = useState<number | null>(null)
  const weeks = [...new Set(roadmap.map(r => r.week))].sort((a, b) => a - b)
  const entry = roadmap.find(r => r.day === sel)

  return (
    <div className="not-prose my-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div className="space-y-3">
        {weeks.map(week => (
          <div key={week} className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
            <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-stone-500 uppercase">
              <span className="mr-1 text-sm" aria-hidden>
                {weekIcon[week]}
              </span>
              {t.week} {week} · {t.weeks[week]}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {roadmap
                .filter(r => r.week === week)
                .map(r => {
                  const isWritten = written.has(r.day)
                  const lit = done.has(r.day)
                  return (
                    <button
                      key={r.day}
                      onMouseEnter={() => setSel(r.day)}
                      onFocus={() => setSel(r.day)}
                      onClick={() => setSel(r.day)}
                      aria-label={`${t.dayLabel(r.day)}: ${r.title[lang]}`}
                      className={`relative flex w-9 flex-col items-center rounded-lg border px-1 pt-1.5 pb-1 transition-colors ${
                        sel === r.day ? 'border-lantern-400/60 bg-lantern-400/10' : 'border-transparent hover:border-white/15'
                      } ${isWritten ? '' : 'opacity-35'}`}
                    >
                      <Lantern lit={lit} size={22} />
                      <span className="mt-0.5 font-mono text-[0.625rem] text-stone-400 tabular-nums">{r.day}</span>
                      {r.crisis && (
                        <span className="absolute -top-1 -right-1 text-[0.6875rem]" aria-hidden>
                          🔥
                        </span>
                      )}
                    </button>
                  )
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 min-h-[5.5rem] rounded-xl border border-white/10 bg-[#14110e] p-4">
        {entry ? (
          <>
            <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-lantern-300/80 uppercase">
              {t.dayLabel(entry.day)} · {written.has(entry.day) ? (done.has(entry.day) ? c.lit : c.open) : c.soon}
              {entry.crisis && ` · 🔥 ${c.crisis}`}
            </p>
            <p className="font-display mt-1 text-lg text-stone-50">{entry.title[lang]}</p>
            <p className="mt-0.5 text-sm text-stone-400">🏮 {entry.event[lang]}</p>
            {written.has(entry.day) && (
              <Link href={`/day/${entry.day}`} className="mt-2 inline-block text-sm !text-lantern-300 hover:!text-lantern-200">
                {c.go} →
              </Link>
            )}
          </>
        ) : (
          <p className="text-sm text-stone-500">{c.pick}</p>
        )}
      </div>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-stone-500">
        <span className="inline-flex items-center gap-1">
          <Lantern lit size={14} /> {c.lit}
        </span>
        <span className="inline-flex items-center gap-1">
          <Lantern lit={false} size={14} /> {c.open}
        </span>
        <span className="inline-flex items-center gap-1 opacity-60">
          <Lantern lit={false} size={14} /> {c.soon}
        </span>
        <span>🔥 {c.crisis}</span>
      </p>
    </div>
  )
}
