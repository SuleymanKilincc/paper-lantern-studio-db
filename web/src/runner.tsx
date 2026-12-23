import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { setupBefore, stepsOf, type Day } from './content'
import { DayDatabase, type RunOutcome, type TableInfo } from './db'
import { diffRows, type RowChanges } from './rowdiff'

// Everything a lesson page needs to run SQL, shared by the steps, the "Run all" button,
// the playground and the database panel, so they always agree on what the database holds.

export interface Flash {
  /** keys of things that just appeared or changed: "t:table", "c:table.column", "r:table" */
  changed: Set<string>
  /** tables or columns that just disappeared, shown in red for a moment */
  removed: { table: string; column?: string }[]
  /** per table: which rows were added, updated (and which cells) or removed */
  rows: Map<string, RowChanges>
}

interface Runner {
  outcomes: Record<string, RunOutcome>
  running: string | null
  starting: boolean
  started: boolean
  tables: TableInfo[]
  flash: Flash
  run: (key: string, sql: string) => Promise<void>
  runAll: () => Promise<void>
  reset: () => Promise<void>
  /** Runs a read-only SELECT and says whether its first value is true (null: it failed). */
  check: (sql: string) => Promise<boolean | null>
}

const RunnerContext = createContext<Runner | null>(null)
export const useRunner = () => useContext(RunnerContext)

const NO_FLASH: Flash = { changed: new Set(), removed: [], rows: new Map() }

function diff(before: TableInfo[], after: TableInfo[]): Flash {
  const changed = new Set<string>()
  const removed: Flash['removed'] = []
  const rows = new Map<string, RowChanges>()
  const old = new Map(before.map(t => [t.name, t]))
  for (const t of after) {
    const o = old.get(t.name)
    if (!o) {
      changed.add(`t:${t.name}`)
      continue
    }
    if (o.rows !== t.rows) changed.add(`r:${t.name}`)
    const oldCols = new Map(o.columns.map(c => [c.name, c]))
    for (const c of t.columns) {
      const oc = oldCols.get(c.name)
      if (!oc || oc.type !== c.type || oc.pk !== c.pk || oc.notNull !== c.notNull || oc.fk !== c.fk) changed.add(`c:${t.name}.${c.name}`)
    }
    for (const rule of t.rules) if (!o.rules.includes(rule)) changed.add(`k:${t.name}:${rule}`)
    for (const oc of o.columns) if (!t.columns.some(c => c.name === oc.name)) removed.push({ table: t.name, column: oc.name })
    if (!o.truncated && !t.truncated) {
      const side = (x: TableInfo) => ({ columns: x.columns.map(c => c.name), rows: x.sample, pk: x.columns.filter(c => c.pk).map(c => c.name) })
      const r = diffRows(side(o), side(t))
      if (r.added.size || r.updated.size || r.removed.length) rows.set(t.name, r)
    }
  }
  for (const o of before) if (!after.some(t => t.name === o.name)) removed.push({ table: o.name })
  return { changed, removed, rows }
}

export function RunnerProvider({ day, children }: { day: Day; children: ReactNode }) {
  const db = useMemo(() => new DayDatabase(day.day, setupBefore(day.day)), [day.day])
  const [outcomes, setOutcomes] = useState<Record<string, RunOutcome>>({})
  const [running, setRunning] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [started, setStarted] = useState(false)
  const [tables, setTables] = useState<TableInfo[]>([])
  const [flash, setFlash] = useState<Flash>(NO_FLASH)
  const tablesRef = useRef<TableInfo[]>([])
  const flashTimer = useRef<number>()

  const refresh = useCallback(
    async (animate: boolean) => {
      const next = await db.snapshot().catch(() => tablesRef.current)
      if (animate) {
        const f = diff(tablesRef.current, next)
        if (f.changed.size || f.removed.length || f.rows.size) {
          setFlash(f)
          window.clearTimeout(flashTimer.current)
          flashTimer.current = window.setTimeout(() => setFlash(NO_FLASH), 2600)
        }
      }
      tablesRef.current = next
      setTables(next)
    },
    [db],
  )

  // A returning visitor gets their saved database back without pressing anything.
  useEffect(() => {
    let alive = true
    db.hasSaved().then(async saved => {
      if (!saved || !alive) return
      setStarting(true)
      await db.start().catch(() => {})
      if (!alive) return
      setStarting(false)
      setStarted(db.started)
      await refresh(false)
    })
    return () => {
      alive = false
      void db.close()
    }
  }, [db, refresh])

  const exec = useCallback(
    async (sql: string) => {
      if (!db.started) setStarting(true)
      const outcome = await db.run(sql)
      setStarting(false)
      setStarted(db.started)
      return outcome
    },
    [db],
  )

  const run = useCallback(
    async (key: string, sql: string) => {
      setRunning(key)
      const outcome = await exec(sql)
      setOutcomes(o => ({ ...o, [key]: outcome }))
      setRunning(null)
      await refresh(true)
    },
    [exec, refresh],
  )

  const reset = useCallback(async () => {
    await db.reset()
    setOutcomes({})
    setStarted(false)
    tablesRef.current = []
    setTables([])
    setFlash(NO_FLASH)
  }, [db])

  const runAll = useCallback(async () => {
    await reset()
    for (const step of stepsOf(day)) {
      setRunning(step.name)
      const outcome = await exec(step.sql)
      setOutcomes(o => ({ ...o, [step.name]: outcome }))
      if (!outcome.ok) break
    }
    setRunning(null)
    await refresh(true)
  }, [day, exec, refresh, reset])

  // For "Check my work": asks the database a yes/no question without touching the results or the panel.
  const check = useCallback(
    async (sql: string) => {
      const outcome = await exec(sql)
      // 42P01 / 42703 / 42883: the table, column or function does not exist yet, so the task is simply not done.
      if (!outcome.ok) return outcome.code === '42P01' || outcome.code === '42703' || outcome.code === '42883' ? false : null
      return outcome.results[outcome.results.length - 1]?.rows[0]?.[0] === true
    },
    [exec],
  )

  const value = { outcomes, running, starting, started, tables, flash, run, runAll, reset, check }
  return <RunnerContext.Provider value={value}>{children}</RunnerContext.Provider>
}
