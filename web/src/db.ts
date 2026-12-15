// A real PostgreSQL running inside the browser (PGlite, compiled to WebAssembly).
// Each lesson page gets its own database, prepared with the SQL of all earlier days.
// It is kept in the browser (IndexedDB), so a page reload does not lose your progress.

import type { PGlite } from '@electric-sql/pglite'

export interface StatementResult {
  command?: string
  rowCount?: number
  fields: { name: string; type: number }[]
  rows: unknown[][]
}

export type RunOutcome =
  | { ok: true; results: StatementResult[]; ms: number }
  | { ok: false; error: string; detail?: string; hint?: string; code?: string }

/** PostgreSQL writes rules back with extra brackets and casts: CHECK ((budget >= (0)::numeric)). */
function plainRule(rule: string) {
  return rule.replace(/\((-?[\d.]+)\)::numeric/g, '$1').replace(/^CHECK \(\((.*)\)\)$/, 'CHECK ($1)')
}

export interface TableInfo {
  name: string
  rows: number
  columns: { name: string; type: string; pk: boolean; unique: boolean; notNull: boolean; fk?: string }[]
  /** UNIQUE, CHECK and DEFAULT rules, written the way SQL writes them. */
  rules: string[]
  /** The first rows, as text (null = NULL), in the order SELECT * returns them. */
  sample: (string | null)[][]
  /** More rows exist than the sample holds. */
  truncated: boolean
}

/** Rows read per table for the panel and its change highlighting. */
export const SAMPLE_ROWS = 200

// PGlite keeps an "idb://NAME" database in IndexedDB under "/pglite/NAME".
const IDB_PREFIX = '/pglite/'
const READY_MARK = 'paper-lantern: setup done'

function hash(text: string) {
  let h = 5381
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

async function storedNames(): Promise<string[] | null> {
  try {
    if (!indexedDB.databases) return null
    return (await indexedDB.databases()).map(d => d.name ?? '').filter(Boolean)
  } catch {
    return null
  }
}

function deleteIdb(name: string) {
  return new Promise<void>(done => {
    try {
      const req = indexedDB.deleteDatabase(name)
      req.onsuccess = req.onerror = req.onblocked = () => done()
    } catch {
      done()
    }
  })
}

export class DayDatabase {
  private db: Promise<PGlite> | null = null
  /** e.g. "pl-day-1-k3j2x": changes whenever the earlier days' SQL changes. */
  private readonly name: string
  private readonly prefix: string

  constructor(
    day: number,
    private readonly setupSql: string[],
  ) {
    this.prefix = `pl-day-${day}-`
    this.name = this.prefix + hash(setupSql.join('\n;\n'))
  }

  get started() {
    return this.db !== null
  }

  /** True when this browser already holds a saved database for this day. */
  async hasSaved() {
    const names = await storedNames()
    return !!names?.includes(IDB_PREFIX + this.name)
  }

  private async open(): Promise<PGlite> {
    // Loaded only when needed (it is a few MB).
    const { PGlite } = await import('@electric-sql/pglite')

    // Saved databases from older versions of this day's lesson are useless now.
    for (const old of (await storedNames()) ?? [])
      if (old.startsWith(IDB_PREFIX + this.prefix) && old !== IDB_PREFIX + this.name) await deleteIdb(old)

    let db: PGlite
    try {
      db = await PGlite.create(`idb://${this.name}`)
    } catch {
      // Storage unavailable (private window, blocked site data) or unreadable: work in memory.
      await deleteIdb(IDB_PREFIX + this.name)
      db = await PGlite.create()
    }

    // The schema comment marks a database whose setup has already run.
    const mark = await db.query<{ c: string | null }>(`SELECT obj_description('public'::regnamespace) AS c`)
    if (mark.rows[0]?.c !== READY_MARK) {
      for (const sql of this.setupSql) await db.exec(sql)
      await db.exec(`COMMENT ON SCHEMA public IS '${READY_MARK}'`)
    }
    return db
  }

  private get() {
    if (!this.db) {
      this.db = this.open()
      this.db.catch(() => (this.db = null)) // a failed start may be retried
    }
    return this.db
  }

  async start() {
    await this.get()
  }

  async run(sql: string): Promise<RunOutcome> {
    try {
      const db = await this.get()
      const t0 = performance.now()
      const results = await db.exec(sql, { rowMode: 'array' })
      return {
        ok: true,
        ms: performance.now() - t0,
        results: results.map(r => ({
          command: r.command,
          rowCount: r.rowCount,
          fields: r.fields.map(f => ({ name: f.name, type: f.dataTypeID })),
          rows: r.rows as unknown as unknown[][],
        })),
      }
    } catch (e) {
      const err = e as { message?: string; detail?: string; hint?: string; code?: string }
      // A file that opened its own BEGIN and then failed would leave the session in an aborted transaction,
      // so every later query would be refused. End it quietly; without a BEGIN this is a harmless no-op.
      // (Revisit on Day 22 if a lesson wants to show the "aborted transaction" state on purpose.)
      try {
        await (await this.get()).exec('ROLLBACK')
      } catch {
        /* nothing to roll back */
      }
      return { ok: false, error: err.message ?? String(e), detail: err.detail, hint: err.hint, code: err.code }
    }
  }

  /** What is in the database right now: tables, columns, keys and row counts. */
  async snapshot(): Promise<TableInfo[]> {
    if (!this.db) return []
    const db = await this.db
    const cols = await db.query<{
      tbl: string
      col: string
      type: string
      notnull: boolean
      pk: boolean
      uniq: boolean
      fk: string | null
    }>(`
      SELECT c.relname AS tbl, a.attname AS col, format_type(a.atttypid, a.atttypmod) AS type,
             a.attnotnull AS notnull,
             EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'p' AND a.attnum = ANY (k.conkey)) AS pk,
             EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype IN ('p', 'u') AND k.conkey = ARRAY[a.attnum]) AS uniq,
             (SELECT f.relname FROM pg_constraint k JOIN pg_class f ON f.oid = k.confrelid
               WHERE k.conrelid = c.oid AND k.contype = 'f' AND a.attnum = ANY (k.conkey) LIMIT 1) AS fk
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
       WHERE n.nspname = 'public' AND c.relkind = 'r'
       ORDER BY c.relname, a.attnum`)
    const tables = new Map<string, TableInfo>()
    for (const r of cols.rows) {
      if (!tables.has(r.tbl)) tables.set(r.tbl, { name: r.tbl, rows: 0, columns: [], rules: [], sample: [], truncated: false })
      tables.get(r.tbl)!.columns.push({ name: r.col, type: shortType(r.type), pk: r.pk, unique: r.uniq, notNull: r.notnull, fk: r.fk ?? undefined })
    }
    const rules = await db.query<{ tbl: string; rule: string }>(`
      SELECT c.relname AS tbl, pg_get_constraintdef(k.oid) AS rule, 0 AS ord
        FROM pg_constraint k
        JOIN pg_class c ON c.oid = k.conrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND k.contype IN ('u', 'c')
      UNION ALL
      SELECT c.relname, a.attname || ' DEFAULT ' || pg_get_expr(d.adbin, d.adrelid), 1
        FROM pg_attrdef d
        JOIN pg_class c ON c.oid = d.adrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
       WHERE n.nspname = 'public'
       ORDER BY 1, 3, 2`)
    for (const r of rules.rows) tables.get(r.tbl)?.rules.push(plainRule(r.rule))
    if (tables.size) {
      const q = [...tables.keys()].map(t => `SELECT '${t.replace(/'/g, "''")}' AS t, count(*)::int AS n FROM public."${t.replace(/"/g, '""')}"`).join(' UNION ALL ')
      const counts = await db.query<{ t: string; n: number }>(q)
      for (const { t, n } of counts.rows) tables.get(t)!.rows = n
    }
    for (const table of tables.values()) {
      const ident = (s: string) => `"${s.replace(/"/g, '""')}"`
      const pk = table.columns.filter(c => c.pk).map(c => ident(c.name))
      // With a primary key the order is stable; without one, show what SELECT * shows.
      const res = await db.query<unknown[]>(
        `SELECT * FROM public.${ident(table.name)}${pk.length ? ` ORDER BY ${pk.join(', ')}` : ''} LIMIT ${SAMPLE_ROWS + 1}`,
        [],
        { rowMode: 'array' },
      )
      table.truncated = res.rows.length > SAMPLE_ROWS
      table.sample = res.rows
        .slice(0, SAMPLE_ROWS)
        .map(row => (row as unknown[]).map((v, i) => (v === null || v === undefined ? null : formatValue(v, res.fields[i]?.dataTypeID ?? 0))))
    }
    return [...tables.values()]
  }

  /** Throw the database away; the next run starts again from the end of the previous day. */
  async reset() {
    const old = this.db
    this.db = null
    if (old) await old.then(db => db.close()).catch(() => {})
    await deleteIdb(IDB_PREFIX + this.name)
  }

  /** Close without deleting (leaving the page). */
  async close() {
    const old = this.db
    this.db = null
    if (old) await old.then(db => db.close()).catch(() => {})
  }
}

/** PostgreSQL's long type names, shortened to the way people write them. */
function shortType(type: string) {
  return type
    .replace('character varying', 'varchar')
    .replace('timestamp without time zone', 'timestamp')
    .replace('timestamp with time zone', 'timestamptz')
    .replace('time without time zone', 'time')
    .replace(/^character\b/, 'char')
}

const DATE = 1082
const TIMESTAMP = 1114
const TIMESTAMPTZ = 1184

export function formatValue(value: unknown, type: number): string {
  if (value === null || value === undefined) return 'NULL'
  if (value instanceof Date) {
    if (type === DATE) return value.toISOString().slice(0, 10)
    // A timestamp WITHOUT time zone has no zone of its own: PGlite builds the Date from its text in the
    // browser's local zone, so read it back with the local getters (toISOString would shift it by the offset).
    if (type === TIMESTAMP) {
      const p = (n: number) => String(n).padStart(2, '0')
      return `${value.getFullYear()}-${p(value.getMonth() + 1)}-${p(value.getDate())} ${p(value.getHours())}:${p(value.getMinutes())}:${p(value.getSeconds())}`
    }
    if (type === TIMESTAMPTZ) return value.toISOString().replace('T', ' ').replace('.000Z', '+00')
    return value.toISOString()
  }
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
