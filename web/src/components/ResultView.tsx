import { useState } from 'react'
import { formatValue, type RunOutcome, type StatementResult } from '../db'
import { useLang } from '../i18n'

// Shows what PostgreSQL answered. Hovering (or tapping) a cell lights up its row and its
// column and names them: the anatomy of a table from Day 1, on every result.

function Grid({ result }: { result: StatementResult }) {
  const { t } = useLang()
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null)
  const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches
  const { fields, rows } = result

  if (rows.length === 0) return <p className="px-4 py-3 text-sm text-stone-400">{t.noRows}</p>

  return (
    <div>
      <div className="overflow-x-auto" onMouseLeave={() => setHover(null)}>
        <table className="w-full border-collapse font-mono text-[0.8125rem]">
          <thead>
            <tr>
              {fields.map((f, c) => (
                <th
                  key={c}
                  className={`border-b border-white/10 px-3 py-2 text-left font-medium whitespace-nowrap transition-colors ${
                    hover?.c === c ? 'bg-lantern-300/15 text-lantern-200' : 'text-stone-400'
                  }`}
                >
                  {f.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((value, c) => {
                  const isCell = hover?.r === r && hover?.c === c
                  const inLine = hover && (hover.r === r || hover.c === c)
                  const text = formatValue(value, fields[c]?.type ?? 0)
                  return (
                    <td
                      key={c}
                      onMouseEnter={() => setHover({ r, c })}
                      onClick={() => setHover({ r, c })}
                      className={`border-b border-white/[0.05] px-3 py-1.5 whitespace-nowrap transition-colors ${
                        isCell
                          ? 'bg-lantern-300/30 text-stone-50'
                          : inLine
                            ? 'bg-lantern-300/[0.08] text-stone-100'
                            : 'text-stone-200'
                      } ${value === null ? 'italic text-stone-500' : ''}`}
                    >
                      {text}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="min-h-[2.25rem] px-3 py-2 text-xs text-stone-400" aria-live="polite">
        {hover ? t.anatomy(hover.r + 1, fields[hover.c]?.name ?? '') : `${t.grid(rows.length, fields.length)} · ${touch ? t.tapHint : t.hoverHint}`}
      </p>
    </div>
  )
}

// "SELECT" counts too here: this branch only shows commands that return no columns, e.g. CREATE TABLE … AS.
const COUNTED = new Set(['INSERT', 'UPDATE', 'DELETE', 'MERGE', 'COPY', 'SELECT'])

export function ResultView({ outcome }: { outcome: RunOutcome }) {
  const { t } = useLang()

  if (!outcome.ok) {
    return (
      <div className="border-t border-rose-400/20 bg-rose-500/[0.07] px-4 py-3 text-sm">
        <p className="font-medium text-rose-300">{t.errorTitle}</p>
        <p className="mt-1 font-mono text-[0.8125rem] text-rose-100">{outcome.error}</p>
        {outcome.detail && <p className="mt-1 font-mono text-xs text-rose-200/80">DETAIL: {outcome.detail}</p>}
        {outcome.hint && <p className="mt-1 font-mono text-xs text-rose-200/80">HINT: {outcome.hint}</p>}
        <p className="mt-2 text-xs text-stone-400">{t.errorTip}</p>
      </div>
    )
  }

  return (
    <div className="border-t border-white/10">
      {outcome.results.map((res, i) =>
        res.fields.length > 0 ? (
          <Grid key={i} result={res} />
        ) : (
          <p key={i} className="px-4 py-2 font-mono text-[0.8125rem] text-emerald-300">
            ✓ {res.command ?? 'OK'}
            {res.command && COUNTED.has(res.command) && res.rowCount !== undefined && (
              <span className="text-stone-400"> · {t.rows(res.rowCount)}</span>
            )}
          </p>
        ),
      )}
    </div>
  )
}
