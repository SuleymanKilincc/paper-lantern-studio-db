import { useState } from 'react'
import { useLang } from '../i18n'

// "What else do I know if I know these columns?" Pick a starting set and follow the arrows (functional
// dependencies) until nothing new appears. The result is the closure; if it reaches every column, the set is a key.

const columns = ['employee_id', 'employee_name', 'department_name', 'floor', 'game_title', 'hours_per_week'] as const
type Col = (typeof columns)[number]

const fds: { left: Col[]; right: Col[] }[] = [
  { left: ['employee_id'], right: ['employee_name', 'department_name'] },
  { left: ['department_name'], right: ['floor'] },
  { left: ['employee_id', 'game_title'], right: ['hours_per_week'] },
]

const presets: Col[][] = [['employee_id'], ['department_name'], ['employee_id', 'game_title']]

const text = {
  en: {
    title: 'Follow the arrows: what does this set of columns determine?',
    start: 'Start with',
    clear: 'Clear',
    rules: 'Dependencies in the sheet',
    round: 'round',
    adds: 'adds',
    nothing: 'adds nothing new',
    missing: 'cannot fire, still missing',
    knows: 'You know now',
    pickSome: 'Pick at least one column.',
    key: 'It reaches every column, and removing any column from the set breaks that: a candidate key.',
    superkey: 'It reaches every column, but a smaller set already did: a superkey, not a minimal key.',
    notKey: 'It does not reach every column, so it is not a key.',
  },
  tr: {
    title: 'Okları takip et: bu sütun kümesi neyi belirler?',
    start: 'Başlangıç',
    clear: 'Temizle',
    rules: 'Tablodaki bağımlılıklar',
    round: 'tur',
    adds: 'ekler',
    nothing: 'yeni bir şey eklemez',
    missing: 'çalışamaz, eksik olan',
    knows: 'Şimdi bildiklerin',
    pickSome: 'En az bir sütun seç.',
    key: 'Her sütuna ulaşıyor ve kümeden herhangi bir sütunu çıkarınca bu bozuluyor: bir aday anahtar.',
    superkey: 'Her sütuna ulaşıyor ama daha küçük bir küme zaten ulaşıyordu: bir süper anahtar, en küçük anahtar değil.',
    notKey: 'Her sütuna ulaşmıyor, yani bir anahtar değil.',
  },
}

function closureOf(start: Col[]) {
  const known = new Set<Col>(start)
  const done = new Map<number, { round: number; added: Col[] }>()
  for (let round = 1; ; round++) {
    const fired: number[] = []
    const snapshot = new Set(known)
    fds.forEach((fd, i) => {
      if (done.has(i) || !fd.left.every(c => snapshot.has(c))) return
      const added = fd.right.filter(c => !known.has(c))
      added.forEach(c => known.add(c))
      done.set(i, { round, added })
      fired.push(i)
    })
    if (fired.length === 0) break
  }
  return { known, done }
}

export function FdClosure() {
  const { lang } = useLang()
  const c = text[lang]
  const [picked, setPicked] = useState<Col[]>(['employee_id'])

  const toggle = (col: Col) => setPicked(p => (p.includes(col) ? p.filter(x => x !== col) : [...p, col]))
  const { known, done } = closureOf(picked)
  const reachesAll = picked.length > 0 && columns.every(col => known.has(col))
  const minimal = reachesAll && picked.every(col => columnsReach(picked.filter(x => x !== col)) < columns.length)
  const verdict = picked.length === 0 ? c.pickSome : !reachesAll ? c.notKey : minimal ? c.key : c.superkey

  const chip = (on: boolean) =>
    `rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${on ? 'border-lantern-400 bg-lantern-400/15 text-lantern-200' : 'border-white/10 text-stone-300 hover:border-lantern-400/50'}`

  return (
    <div className="not-prose my-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-medium text-stone-100">{c.title}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-stone-500">{c.start}</span>
        {columns.map(col => (
          <button key={col} onClick={() => toggle(col)} aria-pressed={picked.includes(col)} className={chip(picked.includes(col))}>
            {col}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map(p => (
          <button key={p.join()} onClick={() => setPicked(p)} className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[0.6875rem] text-stone-400 hover:border-lantern-400/50">
            {p.join(' + ')}
          </button>
        ))}
        <button onClick={() => setPicked([])} className="rounded-lg border border-white/10 px-2.5 py-1 text-[0.6875rem] text-stone-400 hover:border-lantern-400/50">
          {c.clear}
        </button>
      </div>

      <p className="mt-4 font-mono text-xs text-stone-500">{c.rules}</p>
      <ul className="mt-2 space-y-2">
        {fds.map((fd, i) => {
          const hit = done.get(i)
          const missing = fd.left.filter(col => !known.has(col))
          return (
            <li key={i} className={`rounded-lg border px-3 py-2 text-sm ${hit ? 'border-emerald-400/30 bg-emerald-500/[0.05]' : 'border-white/[0.08]'}`}>
              <span className="font-mono text-stone-200">
                {fd.left.join(', ')} <span className="text-lantern-300">→</span> {fd.right.join(', ')}
              </span>
              <span className="ml-2 text-xs text-stone-400">
                {hit
                  ? `✓ ${c.round} ${hit.round}: ${hit.added.length ? `${c.adds} ${hit.added.join(', ')}` : c.nothing}`
                  : `✗ ${c.missing} ${missing.join(', ')}`}
              </span>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite" className="mt-4">
        <p className="font-mono text-xs text-stone-500">{c.knows}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {columns.map(col => (
            <span
              key={col}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${known.has(col) ? 'border-lantern-400/60 bg-lantern-400/15 text-lantern-200' : 'border-white/[0.08] text-stone-600'}`}
            >
              {col}
            </span>
          ))}
        </div>
        <p className={`mt-3 rounded-lg px-3 py-2 text-sm ${reachesAll ? 'bg-emerald-500/[0.08] text-emerald-100' : 'bg-white/[0.04] text-stone-300'}`}>{verdict}</p>
      </div>
    </div>
  )
}

// How many columns a starting set reaches (used to test that a key is minimal).
function columnsReach(start: Col[]) {
  return start.length === 0 ? 0 : closureOf(start).known.size
}
