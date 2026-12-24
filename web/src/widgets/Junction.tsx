import { useState } from 'react'
import { useLang } from '../i18n'

// Many-to-many made visible: tick who works on which game and watch the rows of the table in the
// middle appear. Every tick is exactly one row; a new game is a new row in games, not a new column.

const people = [
  { id: 1, name: 'Emre' },
  { id: 2, name: 'Marek' },
  { id: 3, name: 'Hana' },
  { id: 4, name: 'Kenji' },
]
const firstGames = ['Moonlit Harbor', 'Paper Kites']
const extraGame = 'Lantern Run'
// "game_id:employee_id", the same pairs as in the lesson's data
const start = ['1:1', '1:2', '1:3', '2:2', '2:3', '2:4']

const text = {
  en: {
    title: 'Every tick is one row',
    hint: 'Tick and untick, then watch the table in the middle.',
    person: 'Who',
    add: '+ New game',
    added: 'In the database this is one new row in games. No table changes its shape.',
    rows: (n: number) => `assignments · ${n} ${n === 1 ? 'row' : 'rows'}`,
    empty: 'Nobody is assigned yet.',
    reset: 'Start over',
    works: (who: string, game: string) => `${who} works on ${game}`,
  },
  tr: {
    title: 'Her işaret bir satır',
    hint: 'İşaretle, kaldır ve ortadaki tabloyu izle.',
    person: 'Kim',
    add: '+ Yeni oyun',
    added: 'Veritabanında bu, games tablosuna tek bir yeni satır. Hiçbir tablonun şekli değişmez.',
    rows: (n: number) => `assignments · ${n} satır`,
    empty: 'Henüz kimse atanmadı.',
    reset: 'Baştan başla',
    works: (who: string, game: string) => `${who}, ${game} oyununda çalışıyor`,
  },
}

export function Junction() {
  const { lang } = useLang()
  const c = text[lang]
  const [ticks, setTicks] = useState<string[]>(start)
  const [extra, setExtra] = useState(false)
  const games = extra ? [...firstGames, extraGame] : firstGames

  const toggle = (key: string) => setTicks(t => (t.includes(key) ? t.filter(k => k !== key) : [...t, key]))
  const rows = ticks.map(k => k.split(':').map(Number)).sort(([g1, e1], [g2, e2]) => g1 - g2 || e1 - e2)
  const reset = () => {
    setTicks(start)
    setExtra(false)
  }

  return (
    <div className="not-prose my-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-medium text-stone-100">{c.title}</p>
      <p className="mt-1 text-xs text-stone-500">{c.hint}</p>

      <div className="mt-3 overflow-x-auto">
        <table className="text-sm text-stone-300">
          <thead>
            <tr className="text-xs text-stone-500">
              <th className="py-1 pr-4 text-left font-normal">{c.person}</th>
              {games.map((g, i) => (
                <th key={g} className="px-3 py-1 font-normal">
                  <span className="font-mono text-lantern-300">{i + 1}</span> {g}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map(p => (
              <tr key={p.id} className="border-t border-white/[0.06]">
                <th className="py-1.5 pr-4 text-left font-normal whitespace-nowrap">
                  <span className="font-mono text-xs text-cyan-300">{p.id}</span> {p.name}
                </th>
                {games.map((g, i) => {
                  const key = `${i + 1}:${p.id}`
                  return (
                    <td key={g} className="px-3 py-1.5 text-center">
                      <input type="checkbox" checked={ticks.includes(key)} onChange={() => toggle(key)} aria-label={c.works(p.name, g)} className="size-4 accent-amber-400" />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!extra && (
          <button onClick={() => setExtra(true)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-stone-300 hover:border-lantern-400/50">
            {c.add}
          </button>
        )}
        <button onClick={reset} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-stone-400 hover:border-lantern-400/50">
          ↺ {c.reset}
        </button>
      </div>
      {extra && <p className="mt-2 text-xs text-stone-400">{c.added}</p>}

      <div className="mt-4 rounded-lg border border-white/[0.06] p-3" aria-live="polite">
        <p className="font-mono text-xs text-stone-500">{c.rows(rows.length)}</p>
        {rows.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">{c.empty}</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {rows.map(([g, e]) => (
              <span key={`${g}:${e}`} className="rounded-md border border-white/10 px-2 py-1 font-mono text-xs text-stone-300">
                (<span className="text-lantern-300">{g}</span>, <span className="text-cyan-300">{e}</span>)
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 font-mono text-[0.6875rem] text-stone-600">
          (<span className="text-lantern-300/70">game_id</span>, <span className="text-cyan-300/70">employee_id</span>)
        </p>
      </div>
    </div>
  )
}
