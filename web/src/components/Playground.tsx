import { useState } from 'react'
import { useLang } from '../i18n'
import { useRunner } from '../runner'
import { ResultView } from './ResultView'

// A free SQL box under each lesson, sharing the lesson's database.

const KEY = '__playground'

export function Playground() {
  const { t } = useLang()
  const runner = useRunner()
  const [sql, setSql] = useState('')
  if (!runner) return null

  const outcome = runner.outcomes[KEY]
  const busy = runner.running === KEY
  const empty = runner.started && runner.tables.length === 0
  const run = () => runner.run(KEY, sql.trim() || t.playgroundPlaceholder)

  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-semibold text-stone-50">{t.playground}</h2>
      <p className="mt-2 text-sm text-stone-400">{t.playgroundText}</p>
      {(!runner.started || empty) && (
        <p className="mt-3 rounded-lg border border-amber-300/20 bg-amber-300/[0.05] px-3 py-2 text-sm text-amber-100/90">
          {t.playgroundEmpty}{' '}
          <button onClick={runner.runAll} disabled={runner.running !== null} className="font-medium text-amber-200 underline underline-offset-2 hover:text-amber-100">
            {t.runAll}
          </button>
        </p>
      )}
      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#14110e]">
        <textarea
          value={sql}
          onChange={e => setSql(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault()
              if (runner.running === null) run()
            }
          }}
          placeholder={t.playgroundPlaceholder}
          spellCheck={false}
          rows={5}
          aria-label={t.playground}
          className="block w-full resize-y bg-transparent px-4 py-3 font-mono text-[0.8125rem] leading-relaxed text-stone-100 placeholder:text-stone-600 focus:outline-none"
        />
        <div className="flex items-center gap-3 border-t border-white/[0.06] px-3 py-2">
          <button
            onClick={run}
            disabled={runner.running !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 transition-colors hover:bg-lantern-300 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lantern-300/60"
          >
            <span aria-hidden>▶</span> {busy ? t.running : t.run}
          </button>
          {busy && runner.starting && <span className="text-xs text-stone-400">{t.starting}</span>}
        </div>
        {outcome && <ResultView outcome={outcome} />}
      </div>
    </section>
  )
}
