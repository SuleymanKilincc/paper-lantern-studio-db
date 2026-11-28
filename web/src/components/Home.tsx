import { useLayoutEffect } from 'react'
import { appendices, days, REPO_URL } from '../content'
import { useLang } from '../i18n'
import { useProgress } from '../progress'
import { Link } from '../router'
import { Lantern } from './Lantern'
import { GitHubIcon } from './Layout'

export function Home() {
  const { lang, t } = useLang()
  const { done } = useProgress()
  useLayoutEffect(() => {
    document.title = `Paper Lantern · ${t.tagline}`
  }, [t])
  const weeks = [...new Set(days.map(d => d.week))].sort((a, b) => a - b)

  const features = [
    { title: t.featTheory, text: t.featTheoryText },
    { title: t.featBrowser, text: t.featBrowserText },
    { title: t.featChallenge, text: t.featChallengeText },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="relative py-16 sm:py-24">
        <div className="hero-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
        {/* Three paper lanterns hanging over the hero */}
        <div className="pointer-events-none absolute top-0 right-2 hidden items-start gap-10 md:flex lg:right-10" aria-hidden>
          {[
            { size: 72, drop: 40, delay: '0s' },
            { size: 112, drop: 0, delay: '-1.2s' },
            { size: 60, drop: 90, delay: '-2.1s' },
          ].map((l, i) => (
            <div key={i} className="lantern-sway flex flex-col items-center" style={{ animationDelay: l.delay }}>
              <span className="w-px bg-gradient-to-b from-transparent to-lantern-600/60" style={{ height: 40 + l.drop }} />
              <Lantern size={l.size} />
            </div>
          ))}
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-lantern-300/80">{t.heroEyebrow}</p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-semibold text-stone-50 sm:text-6xl">{t.tagline}</h1>
        <p className="mt-6 max-w-2xl leading-relaxed text-stone-400">{t.heroText}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/day/0"
            className="inline-flex items-center gap-2 rounded-lg bg-lantern-400 px-4 py-2.5 text-sm font-medium text-stone-950 transition-colors hover:bg-lantern-300"
          >
            {t.start} →
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-stone-100 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
          >
            <GitHubIcon /> {t.github}
          </a>
        </div>
      </section>

      <section className="grid gap-4 pb-16 sm:grid-cols-3">
        {features.map(f => (
          <div key={f.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
            <h2 className="font-medium text-stone-100">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-400">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="pb-20">
        <h2 className="font-display text-3xl font-semibold text-stone-50">{t.days}</h2>
        {weeks.map(week => (
          <div key={week} className="mt-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-stone-500">
              {t.week} {week} · {t.weeks[week]}
            </p>
            <ul className="mt-3 grid gap-3">
              {days
                .filter(d => d.week === week)
                .map(d => (
                  <li key={d.day}>
                    <Link
                      href={`/day/${d.day}`}
                      className="group flex gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-lantern-300/30 hover:bg-white/[0.04] sm:p-5"
                    >
                      <span className="flex shrink-0 flex-col items-center gap-1">
                        <Lantern lit={done.has(d.day)} size={26} />
                        <span className="font-mono text-sm font-semibold text-lantern-300/80 tabular-nums">{String(d.day).padStart(2, '0')}</span>
                      </span>
                      <span>
                        <span className="block font-medium text-stone-100 group-hover:text-lantern-100">{d.title[lang]}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-stone-400">{d.summary[lang]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <p className="mt-6 text-sm text-stone-500">{t.moreSoon}</p>
        {appendices.length > 0 && (
          <div className="mt-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-stone-500">{t.appendix}</p>
            <ul className="mt-3 grid gap-3">
              {appendices.map(a => (
                <li key={a.id}>
                  <Link
                    href={a.route}
                    className="group block rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-lantern-300/30 hover:bg-white/[0.04] sm:p-5"
                  >
                    <span className="block font-medium text-stone-100 group-hover:text-lantern-100">{a.title[lang]}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-stone-400">{a.summary[lang]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
