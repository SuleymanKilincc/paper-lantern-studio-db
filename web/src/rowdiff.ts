// Which rows of a table were added, changed or removed between two snapshots?
//
// With a primary key this is exact: rows are matched by their key. Without one (Day 1's table
// has none on purpose) the database itself cannot say which row is "the same row", so we do
// what a person would: identical rows are the same row; of the rest, an old and a new row
// that agree on most of their shared columns are taken to be one row that was updated.

export type Cell = string | null

export interface RowChanges {
  /** indexes into the new sample */
  added: Set<number>
  /** index into the new sample -> names of the columns whose value changed */
  updated: Map<number, Set<string>>
  /** rows that disappeared, in the old table's column order */
  removed: Cell[][]
  removedColumns: string[]
}

interface Side {
  columns: string[]
  rows: Cell[][]
  pk: string[]
}

export function diffRows(before: Side, after: Side): RowChanges {
  const shared = after.columns.filter(c => before.columns.includes(c))
  const pick = (side: Side, row: Cell[], cols: string[]) => cols.map(c => row[side.columns.indexOf(c)])
  const key = (side: Side, row: Cell[], cols: string[]) => JSON.stringify(pick(side, row, cols))

  const added = new Set<number>()
  const updated = new Map<number, Set<string>>()
  const oldLeft = new Map<number, Cell[]>(before.rows.map((r, i) => [i, r]))
  const newLeft: number[] = []

  // 1. Unchanged rows: identical on every shared column (a new column alone is not a change).
  const pool = new Map<string, number[]>()
  before.rows.forEach((r, i) => {
    const k = key(before, r, shared)
    pool.set(k, [...(pool.get(k) ?? []), i])
  })
  after.rows.forEach((r, i) => {
    const same = pool.get(key(after, r, shared))
    if (same?.length) oldLeft.delete(same.shift()!)
    else newLeft.push(i)
  })

  // 2. Updated rows: matched by primary key when there is one, otherwise by similarity.
  const pk = after.pk.length && after.pk.every(c => before.columns.includes(c)) ? after.pk : []
  for (const i of newLeft) {
    const row = after.rows[i]
    let best: number | undefined
    let bestScore = 0
    for (const [j, old] of oldLeft) {
      if (pk.length) {
        if (key(after, row, pk) === key(before, old, pk)) {
          best = j
          break
        }
        continue
      }
      const score = shared.filter(c => row[after.columns.indexOf(c)] === old[before.columns.indexOf(c)]).length
      if (score > bestScore && score * 2 >= shared.length) {
        best = j
        bestScore = score
      }
    }
    if (best === undefined) {
      added.add(i)
      continue
    }
    const old = oldLeft.get(best)!
    oldLeft.delete(best)
    updated.set(i, new Set(shared.filter(c => row[after.columns.indexOf(c)] !== old[before.columns.indexOf(c)])))
  }

  return {
    added,
    updated,
    removed: [...oldLeft.values()],
    removedColumns: before.columns.filter(c => !after.columns.includes(c)),
  }
}
