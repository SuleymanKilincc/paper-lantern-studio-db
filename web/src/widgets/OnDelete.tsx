import { useState } from 'react'
import { useLang } from '../i18n'

// What happens to the rows that point at a row you delete? Pick the rule, press the button, see it.
// The same three rules the lesson uses with real SQL (NO ACTION, CASCADE, SET NULL).

type Rule = 'NO ACTION' | 'CASCADE' | 'SET NULL'
const rules: Rule[] = ['NO ACTION', 'CASCADE', 'SET NULL']

const bugs = ['Kite string clips through walls', 'Menu music loops twice']

const text = {
  en: {
    title: 'Delete a game, see what happens to its bugs',
    rule: 'ON DELETE',
    required: 'bugs.game_id is NOT NULL',
    run: 'Run DELETE',
    reset: '↺ Reset',
    game: 'games',
    bugs: 'bugs',
    gone: 'deleted',
    empty: 'empty',
    refused: 'Refused',
    results: {
      'NO ACTION': 'The database refuses: “update or delete on table games violates foreign key constraint … the key is still referenced from table bugs”. Nothing changes.',
      CASCADE: 'The game is deleted and its bugs go with it.',
      'SET NULL': 'The game is deleted. The bugs stay and their game_id becomes empty.',
      blocked: 'The database refuses: “null value in column game_id violates not-null constraint”. The rule wants to empty a column that must be filled, so nothing changes.',
    },
    hint: 'Try SET NULL with and without the NOT NULL box: a pointer can only be emptied if it is allowed to be empty.',
  },
  tr: {
    title: 'Bir oyunu sil, hatalarına ne olduğuna bak',
    rule: 'ON DELETE',
    required: 'bugs.game_id NOT NULL',
    run: 'DELETE çalıştır',
    reset: '↺ Sıfırla',
    game: 'games',
    bugs: 'bugs',
    gone: 'silindi',
    empty: 'boş',
    refused: 'Reddedildi',
    results: {
      'NO ACTION': 'Veritabanı reddeder: “update or delete on table games violates foreign key constraint … the key is still referenced from table bugs”. Hiçbir şey değişmez.',
      CASCADE: 'Oyun silinir ve hataları da onunla gider.',
      'SET NULL': 'Oyun silinir. Hatalar kalır ve game_id değerleri boşalır.',
      blocked: 'Veritabanı reddeder: “null value in column game_id violates not-null constraint”. Kural, dolu olması gereken bir sütunu boşaltmak istiyor, bu yüzden hiçbir şey değişmez.',
    },
    hint: 'SET NULL’ı NOT NULL kutusu işaretliyken ve değilken dene: bir gösterici ancak boş kalmasına izin varsa boşaltılabilir.',
  },
}

export function OnDelete() {
  const { lang } = useLang()
  const c = text[lang]
  const [rule, setRule] = useState<Rule>('NO ACTION')
  const [notNull, setNotNull] = useState(true)
  const [ran, setRan] = useState(false)

  const blocked = rule === 'NO ACTION' || (rule === 'SET NULL' && notNull)
  const deleted = ran && !blocked
  const gameGone = deleted
  const bugsGone = deleted && rule === 'CASCADE'
  const emptied = deleted && rule === 'SET NULL'
  const message = !ran ? null : rule === 'SET NULL' && notNull ? c.results.blocked : c.results[rule]

  const pick = (r: Rule) => {
    setRule(r)
    setRan(false)
  }
  const chip = (on: boolean) =>
    `rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${on ? 'border-lantern-400 bg-lantern-400/15 text-lantern-200' : 'border-white/10 text-stone-300 hover:border-lantern-400/50'}`

  return (
    <div className="not-prose my-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-medium text-stone-100">{c.title}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-stone-500">{c.rule}</span>
        {rules.map(r => (
          <button key={r} onClick={() => pick(r)} aria-pressed={rule === r} className={chip(rule === r)}>
            {r}
          </button>
        ))}
        <label className="ml-1 flex items-center gap-2 text-xs text-stone-300">
          <input type="checkbox" checked={notNull} onChange={e => { setNotNull(e.target.checked); setRan(false) }} className="size-4 accent-amber-400" />
          <span className="font-mono">{c.required}</span>
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-lg border p-3 ${gameGone ? 'border-rose-400/30 bg-rose-500/[0.05]' : 'border-white/[0.08]'}`}>
          <p className="font-mono text-xs text-stone-500">{c.game}</p>
          <p className={`mt-2 font-mono text-sm ${gameGone ? 'text-stone-500 line-through' : 'text-stone-200'}`}>
            <span className="text-lantern-300">2</span> Paper Kites
          </p>
          {gameGone && <p className="mt-1 text-xs text-rose-300">{c.gone}</p>}
        </div>
        <div className="rounded-lg border border-white/[0.08] p-3">
          <p className="font-mono text-xs text-stone-500">{c.bugs}</p>
          {bugsGone ? (
            <p className="mt-2 text-xs text-rose-300">{c.gone}: 2</p>
          ) : (
            <ul className="mt-2 space-y-1 font-mono text-sm text-stone-200">
              {bugs.map(b => (
                <li key={b}>
                  <span className={emptied ? 'text-rose-300' : 'text-lantern-300'}>{emptied ? c.empty : 2}</span> <span className="text-stone-400">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button onClick={() => setRan(true)} className="rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 hover:bg-lantern-300">
          ▶ {c.run}
        </button>
        <button onClick={() => setRan(false)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-stone-400 hover:border-lantern-400/50">
          {c.reset}
        </button>
        <code className="font-mono text-xs text-stone-500">DELETE FROM games WHERE game_id = 2;</code>
      </div>

      <div aria-live="polite" className="mt-3 min-h-10">
        {message ? (
          <p className={`rounded-lg px-3 py-2 text-sm ${deleted ? 'bg-emerald-500/[0.08] text-emerald-100' : 'bg-rose-500/[0.07] text-stone-200'}`}>
            {!deleted && <strong>{c.refused}. </strong>}
            {message}
          </p>
        ) : (
          <p className="text-xs text-stone-500">{c.hint}</p>
        )}
      </div>
    </div>
  )
}
