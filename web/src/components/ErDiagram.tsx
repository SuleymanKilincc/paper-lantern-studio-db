import type { TableInfo } from '../db'
import { useLang } from '../i18n'
import type { Flash } from '../runner'

// A small live map of the relationships: one box per table that takes part in a foreign key,
// referenced tables on top, a line down to every table that points at them. "1" and "N" mark
// the two ends. It is drawn from the real catalog, so it changes with the learner's database.

const WIDTH = 264
const BOX_H = 26
const SELF_H = 38
const GAP_X = 10
const GAP_Y = 40
const PER_ROW = 3

interface Edge {
  from: string
  column: string
  to: string
  one: boolean
}

function layout(tables: TableInfo[]) {
  const edges: Edge[] = tables.flatMap(t =>
    t.columns.filter(c => c.fk).map(c => ({ from: t.name, column: c.name, to: c.fk!, one: c.unique })),
  )
  const names = [...new Set(edges.flatMap(e => [e.from, e.to]))].sort()
  const links = edges.filter(e => e.from !== e.to)

  // A table sits one level below the lowest table it points at. The seen set stops cycles.
  const level = (name: string, seen: Set<string>): number => {
    const parents = links.filter(e => e.from === name && !seen.has(e.to))
    return parents.length ? 1 + Math.max(...parents.map(e => level(e.to, new Set([...seen, name])))) : 0
  }
  const depth = new Map(names.map(n => [n, level(n, new Set())]))
  // Then move a referenced table down until it sits right above the tables that point at it, so a
  // line never has to pass behind an unrelated box (which would look like a link to that box).
  for (const n of [...names].sort((a, b) => depth.get(b)! - depth.get(a)!)) {
    const below = links.filter(e => e.to === n).map(e => depth.get(e.from)!)
    if (below.length) depth.set(n, Math.max(depth.get(n)!, Math.min(...below) - 1))
  }
  const levels: string[][] = []
  for (const n of names) (levels[depth.get(n)!] ??= []).push(n)

  const boxes = new Map<string, { x: number; y: number; w: number; h: number; self: string[] }>()
  let y = 1
  for (const group of levels.filter(Boolean)) {
    // Put each table roughly under the tables it points at, so fewer lines cross.
    const pull = (n: string) => {
      const xs = links.filter(e => e.from === n).map(e => boxes.get(e.to)).filter(b => b !== undefined).map(b => b.x + b.w / 2)
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : WIDTH / 2
    }
    const sorted = [...group].sort((a, b) => pull(a) - pull(b) || a.localeCompare(b))
    for (let i = 0; i < sorted.length; i += PER_ROW) {
      const row = sorted.slice(i, i + PER_ROW)
      const w = Math.min(120, (WIDTH - GAP_X * (row.length - 1) - 2) / row.length)
      const left = (WIDTH - (w * row.length + GAP_X * (row.length - 1))) / 2
      const self = row.map(n => edges.filter(e => e.from === n && e.to === n).map(e => e.column))
      const h = self.some(s => s.length) ? SELF_H : BOX_H
      row.forEach((n, j) => boxes.set(n, { x: left + j * (w + GAP_X), y, w, h, self: self[j] }))
      y += h + GAP_Y
    }
  }
  return { edges, links, boxes, height: y - GAP_Y + 1 }
}

export default function ErDiagram({ tables, flash }: { tables: TableInfo[]; flash: Flash }) {
  const { t } = useLang()
  const { edges, links, boxes, height } = layout(tables)
  if (!edges.length) return null

  const fresh = (e: Edge) => flash.changed.has(`t:${e.from}`) || flash.changed.has(`c:${e.from}.${e.column}`)
  const fit = (text: string, width: number) => (text.length * 6.3 > width ? { textLength: width, lengthAdjust: 'spacingAndGlyphs' as const } : {})

  return (
    <figure className="rounded-xl border border-white/10 bg-white/[0.02] px-2 pt-2 pb-1.5">
      <figcaption className="mb-1.5 px-1 font-mono text-[0.6875rem] text-stone-500">{t.relationships}</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${height}`} className="mx-auto block w-full max-w-sm" role="img" aria-label={edges.map(e => `${e.from}.${e.column} → ${e.to}`).join(', ')}>
        {links.map(e => {
          const child = boxes.get(e.from)!
          const parent = boxes.get(e.to)!
          // Several foreign keys in one table leave from different points of its top edge, ordered
          // left to right like the tables at the other end, so a table's own lines do not cross.
          const mine = links.filter(l => l.from === e.from).sort((a, b) => boxes.get(a.to)!.x - boxes.get(b.to)!.x)
          const x1 = child.x + (child.w * (mine.indexOf(e) + 1)) / (mine.length + 1)
          const theirs = links.filter(l => l.to === e.to).sort((a, b) => boxes.get(a.from)!.x - boxes.get(b.from)!.x)
          const x2 = parent.x + (parent.w * (theirs.indexOf(e) + 1)) / (theirs.length + 1)
          const y1 = child.y
          const y2 = parent.y + parent.h
          const mid = (y1 + y2) / 2
          const color = fresh(e) ? 'text-emerald-300' : 'text-lantern-300/70'
          return (
            <g key={`${e.from}.${e.column}`} className={`transition-colors duration-700 ${color}`}>
              <title>{`${e.from}.${e.column} → ${e.to}`}</title>
              <path d={`M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`} fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx={x2} cy={y2} r="2.5" fill="currentColor" />
              <text x={x2 + 5} y={y2 + 11} fill="currentColor" fontSize="10" className="font-mono">
                1
              </text>
              <text x={x1 + 5} y={y1 - 4} fill="currentColor" fontSize="10" className="font-mono">
                {e.one ? '1' : 'N'}
              </text>
            </g>
          )
        })}
        {[...boxes].map(([name, b]) => (
          <g key={name}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="6"
              strokeWidth="1"
              className={`transition-colors duration-700 ${flash.changed.has(`t:${name}`) ? 'fill-emerald-950 stroke-emerald-400/70' : 'fill-[#1a1511] stroke-white/20'}`}
            />
            <text x={b.x + b.w / 2} y={b.y + 17} textAnchor="middle" fontSize="10.5" className="fill-stone-100 font-mono" {...fit(name, b.w - 10)}>
              {name}
            </text>
            {b.self.length > 0 && (
              <text x={b.x + b.w / 2} y={b.y + 31} textAnchor="middle" fontSize="9.5" className="fill-lantern-300 font-mono" {...fit(`↻ ${b.self.join(', ')}`, b.w - 10)}>
                ↻ {b.self.join(', ')}
              </text>
            )}
          </g>
        ))}
      </svg>
    </figure>
  )
}
