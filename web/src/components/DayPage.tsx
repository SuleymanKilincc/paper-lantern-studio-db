import { useLayoutEffect, type ReactNode } from 'react'
import { findAppendix, findDay, type Page } from '../content'
import { useLang } from '../i18n'
import { useProgress } from '../progress'
import { Link } from '../router'
import { RunnerProvider, useRunner } from '../runner'
import { DbPanelAside, DbPanelSheet } from './DbPanel'
import { Lantern } from './Lantern'
import { Lesson } from './Lesson'
import { NavList } from './NavList'
import { Playground } from './Playground'

function NotFound() {
  const { t } = useLang()
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-stone-400">{t.notFound}</p>
      <Link href="/" className="mt-4 inline-block text-lantern-300 hover:text-lantern-200">
        ← {t.home}
      </Link>
    </div>
  )
}

/** Sidebar | content | (optional) database panel. */
function Shell({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6 xl:gap-10">
      <aside className="hidden w-60 shrink-0 py-10 lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
          <NavList />
        </div>
      </aside>
      <div className="min-w-0 flex-1 py-10">{children}</div>
      {aside}
    </div>
  )
}

function PrevNext({ prev, next }: { prev?: Page & { day?: number }; next?: Page & { day?: number } }) {
  const { lang, t } = useLang()
  const card = (p: Page & { day?: number }, dir: 'prev' | 'next') => (
    <Link
      href={p.route}
      className={`group flex-1 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 transition-colors hover:border-lantern-300/30 hover:bg-white/[0.04] ${dir === 'next' ? 'text-right' : ''}`}
    >
      <span className="block text-xs text-stone-500">
        {dir === 'prev' ? `← ${t.prev}` : `${t.next} →`}
        {p.day !== undefined && ` · ${t.dayLabel(p.day)}`}
      </span>
      <span className="mt-0.5 block text-sm font-medium text-stone-200 group-hover:text-lantern-100">{p.title[lang]}</span>
    </Link>
  )
  return (
    <nav className="mt-14 flex flex-col gap-3 border-t border-white/[0.06] pt-6 sm:flex-row">
      {prev ? card(prev, 'prev') : <span className="hidden flex-1 sm:block" />}
      {next ? card(next, 'next') : <span className="hidden flex-1 sm:block" />}
    </nav>
  )
}

function CompleteDay({ n }: { n: number }) {
  const { t } = useLang()
  const { done, toggle } = useProgress()
  const lit = done.has(n)
  return (
    <div
      className={`mt-14 flex flex-wrap items-center gap-4 rounded-2xl border px-5 py-4 transition-colors ${lit ? 'border-lantern-400/40 bg-lantern-400/[0.08]' : 'border-white/10 bg-white/[0.02]'}`}
    >
      <Lantern lit={lit} size={40} />
      <div className="min-w-0 flex-1">
        {lit ? (
          <p className="font-display text-lg font-semibold text-lantern-200">{t.lanternLit(n)}</p>
        ) : (
          <button
            onClick={() => toggle(n)}
            className="rounded-lg bg-lantern-400 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-lantern-300"
          >
            🏮 {t.lightLantern(n)}
          </button>
        )}
        <p className="mt-1.5 text-xs text-stone-500">
          {t.completeHint}
          {lit && (
            <button onClick={() => toggle(n)} className="ml-2 text-stone-400 underline underline-offset-2 hover:text-stone-200">
              {t.undo}
            </button>
          )}
        </p>
      </div>
    </div>
  )
}

function DbBar() {
  const { t } = useLang()
  const runner = useRunner()!
  return (
    <div className="mt-6 rounded-xl border border-lantern-300/15 bg-lantern-300/[0.04] px-4 py-3 text-sm">
      <p className="text-stone-300">{t.dbIntro}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={runner.runAll}
          disabled={runner.running !== null}
          title={t.runAllHint}
          className="inline-flex items-center gap-1.5 rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 transition-colors hover:bg-lantern-300 disabled:opacity-60"
        >
          <span aria-hidden>▶▶</span> {t.runAll}
        </button>
        <button
          onClick={runner.reset}
          disabled={runner.running !== null}
          className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-stone-100 transition-colors hover:border-white/25 hover:bg-white/[0.06] disabled:opacity-60"
        >
          ↺ {t.reset}
        </button>
        {runner.starting && <span className="text-xs text-stone-400">{t.starting}</span>}
      </div>
    </div>
  )
}

export function DayPage({ n }: { n: number }) {
  const { lang, t } = useLang()
  const day = findDay(n)

  // Before the first paint, so the tab never shows the generic title first.
  useLayoutEffect(() => {
    if (day) document.title = `${t.dayLabel(day.day)} · ${day.title[lang]} · Paper Lantern`
  }, [day, lang, t])

  if (!day) return <NotFound />

  const hasSql = day.sql.length > 0
  const nav = <PrevNext prev={findDay(n - 1)} next={findDay(n + 1)} />
  const header = (
    <>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-lantern-300/80">
        {t.week} {day.week} · {t.weeks[day.week]}
      </p>
      <div className="mt-4 flex flex-wrap gap-2" aria-label={t.concepts}>
        {day.concepts[lang].map(c => (
          <span key={c} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-xs text-stone-300">
            {c}
          </span>
        ))}
      </div>
    </>
  )

  if (!hasSql)
    return (
      <Shell>
        {header}
        <Lesson markdown={day.readme[lang]} page={day} />
        <CompleteDay n={day.day} />
        {nav}
      </Shell>
    )

  return (
    <RunnerProvider day={day}>
      <Shell aside={<DbPanelAside />}>
        {header}
        <DbBar />
        <Lesson markdown={day.readme[lang]} page={day} />
        <Playground />
        <CompleteDay n={day.day} />
        {nav}
      </Shell>
      <DbPanelSheet />
    </RunnerProvider>
  )
}

export function AppendixPage({ id }: { id: string }) {
  const { lang, t } = useLang()
  const page = findAppendix(id)
  useLayoutEffect(() => {
    if (page) document.title = `${page.title[lang]} · Paper Lantern`
  }, [page, lang])
  if (!page) return <NotFound />
  return (
    <Shell>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-lantern-300/80">
        {t.appendix} {page.id.toUpperCase()}
      </p>
      <Lesson markdown={page.readme[lang]} page={page} />
    </Shell>
  )
}
