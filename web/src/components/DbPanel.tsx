import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { TableInfo } from '../db'
import { useLang } from '../i18n'
import { useRunner, type Flash } from '../runner'
import ErDiagram from './ErDiagram'

// "What is in the database right now?" Every table with its columns, types and keys, and its
// first rows — refreshed after every run. What just changed lights up for a moment:
// new rows and columns green, changed cells yellow, removed rows and columns red.

const SHOWN_ROWS = 8

function Legend() {
  const { t } = useLang()
  const dot = (cls: string, label: string) => (
    <span className="inline-flex items-center gap-1">
      <span className={`h-2 w-2 rounded-full ${cls}`} aria-hidden />
      {label}
    </span>
  )
  return (
    <p className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] text-stone-500">
      {dot('bg-emerald-400', t.legendNew)}
      {dot('bg-yellow-300', t.legendChanged)}
      {dot('bg-rose-400', t.legendRemoved)}
    </p>
  )
}

function Rows({ table, flash }: { table: TableInfo; flash: Flash }) {
  const { t } = useLang()
  const changes = flash.rows.get(table.name)
  const shown = table.sample.slice(0, SHOWN_ROWS)
  const more = table.rows - shown.length
  const newCol = (c: string) => flash.changed.has(`c:${table.name}.${c}`)

  if (table.rows === 0 && !changes?.removed.length) return <p className="px-3 pb-2.5 text-xs text-stone-500 italic">{t.emptyTable}</p>

  return (
    <div className="overflow-x-auto px-1.5 pb-2">
      <table className="w-full border-collapse font-mono text-[0.6875rem] leading-tight">
        <thead>
          <tr>
            {table.columns.map(c => (
              <th
                key={c.name}
                className={`px-1.5 py-1 text-left font-medium whitespace-nowrap transition-colors duration-700 ${newCol(c.name) ? 'bg-emerald-400/25 text-emerald-200' : 'text-stone-500'}`}
              >
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, i) => {
            const added = changes?.added.has(i)
            const cells = changes?.updated.get(i)
            return (
              <tr key={i} className={`border-t border-white/[0.04] transition-colors duration-700 ${added ? 'bg-emerald-400/20' : ''}`}>
                {row.map((v, c) => {
                  const col = table.columns[c]?.name ?? ''
                  const changed = cells?.has(col)
                  return (
                    <td
                      key={c}
                      className={`px-1.5 py-1 whitespace-nowrap transition-colors duration-700 ${changed ? 'bg-yellow-300/30 text-yellow-100' : added ? 'text-emerald-100' : 'text-stone-300'} ${v === null ? 'text-stone-600 italic' : ''}`}
                    >
                      {v ?? 'NULL'}
                    </td>
                  )
                })}
              </tr>
            )
          })}
          {changes?.removed.slice(0, SHOWN_ROWS).map((row, i) => (
            <tr key={`x${i}`} className="border-t border-white/[0.04] bg-rose-500/15">
              {row.map((v, c) => (
                <td key={c} className="px-1.5 py-1 whitespace-nowrap text-rose-300 line-through">
                  {v ?? 'NULL'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {more > 0 && <p className="px-1.5 pt-1.5 text-[0.6875rem] text-stone-500">{t.moreRows(more)}</p>}
    </div>
  )
}

function TableCard({ table, flash }: { table: TableInfo; flash: Flash }) {
  const { t } = useLang()
  const [open, setOpen] = useState(true)
  const isNew = flash.changed.has(`t:${table.name}`)
  const glow = (key: string) => (flash.changed.has(key) ? 'bg-emerald-400/20 text-emerald-200' : '')
  const hasPk = table.columns.some(c => c.pk)

  return (
    <div
      className={`overflow-hidden rounded-xl border transition-colors duration-700 ${isNew ? 'border-emerald-400/50 bg-emerald-400/[0.06]' : 'border-white/10 bg-white/[0.02]'}`}
    >
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex w-full items-baseline justify-between gap-2 border-b border-white/[0.06] px-3 py-2 text-left hover:bg-white/[0.03]"
      >
        <span className="font-mono text-sm font-medium text-stone-100">
          <span className="mr-1.5 inline-block w-2 text-stone-500" aria-hidden>
            {open ? '▾' : '▸'}
          </span>
          {table.name}
        </span>
        <span className={`rounded px-1.5 font-mono text-xs text-stone-400 transition-colors duration-700 ${glow(`r:${table.name}`)}`}>{t.rows(table.rows)}</span>
      </button>

      <ul className="px-1.5 py-1.5">
        {table.columns.map(c => (
          <li
            key={c.name}
            className={`flex items-baseline justify-between gap-2 rounded px-1.5 py-0.5 font-mono text-xs transition-colors duration-700 ${glow(`c:${table.name}.${c.name}`)}`}
          >
            <span className="min-w-0 break-words text-stone-200">
              {c.pk && (
                <span title={t.primaryKey} className="mr-1">
                  🔑
                </span>
              )}
              {c.name}
              {c.fk && <span className="ml-1 text-lantern-300">→ {c.fk}</span>}
            </span>
            <span className="shrink-0 text-stone-500">
              {c.type}
              {c.notNull && !c.pk && <span title="NOT NULL"> !</span>}
            </span>
          </li>
        ))}
        {flash.removed
          .filter(r => r.table === table.name && r.column)
          .map(r => (
            <li key={`x-${r.column}`} className="flex rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-xs text-rose-300 line-through">
              {r.column}
            </li>
          ))}
      </ul>
      {table.rules.length > 0 && (
        <ul className="border-t border-white/[0.06] px-1.5 py-1.5" aria-label={t.rules}>
          {table.rules.map(rule => (
            <li key={rule} className={`rounded px-1.5 py-0.5 font-mono text-[0.6875rem] break-words text-stone-400 transition-colors duration-700 ${glow(`k:${table.name}:${rule}`)}`}>
              {rule}
            </li>
          ))}
        </ul>
      )}
      {!hasPk && <p className="px-3 pb-2 text-[0.6875rem] text-lantern-200/70">{t.noPrimaryKey}</p>}

      {open && (
        <div className="border-t border-white/[0.06] pt-1.5">
          <Rows table={table} flash={flash} />
        </div>
      )}
    </div>
  )
}

function PanelBody() {
  const { t } = useLang()
  const runner = useRunner()!
  const { tables, flash, started, starting } = runner

  if (!started) return <p className="text-sm text-stone-500">{starting ? t.starting : t.panelIdle}</p>

  return (
    <div>
      <Legend />
      <div className="space-y-3">
        {tables.length === 0 && flash.removed.length === 0 && <p className="text-sm text-stone-500">{t.panelEmpty}</p>}
        <ErDiagram tables={tables} flash={flash} />
        {tables.map(table => (
          <TableCard key={table.name} table={table} flash={flash} />
        ))}
        {flash.removed
          .filter(r => !r.column)
          .map(r => (
            <div key={`x-${r.table}`} className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 font-mono text-sm text-rose-300 line-through">
              {r.table}
            </div>
          ))}
      </div>
    </div>
  )
}

/** Sticky column on wide screens. */
export function DbPanelAside() {
  const { t } = useLang()
  return (
    <aside className="hidden w-72 shrink-0 py-10 xl:block" aria-label={t.panelTitle}>
      <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
        <p className="mb-2 font-mono text-xs tracking-[0.2em] text-stone-500 uppercase">🗄️ {t.panelTitle}</p>
        <PanelBody />
      </div>
    </aside>
  )
}

/** Floating button + bottom drawer on narrower screens. */
export function DbPanelSheet() {
  const { t } = useLang()
  const runner = useRunner()!
  const [open, setOpen] = useState(false)
  const pulse = runner.flash.changed.size > 0 || runner.flash.removed.length > 0 || runner.flash.rows.size > 0

  return (
    <div className="xl:hidden">
      <button
        onClick={() => setOpen(true)}
        className={`fixed right-4 bottom-20 z-30 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium shadow-lg shadow-black/40 backdrop-blur transition-colors ${
          pulse ? 'border-emerald-400/60 bg-emerald-950/90 text-emerald-100' : 'border-lantern-300/25 bg-[#1a1511]/95 text-stone-100'
        }`}
      >
        <span aria-hidden>🗄️</span> {t.panelTitle}
        {runner.started && <span className="font-mono text-xs text-stone-400">({t.tableCount(runner.tables.length)})</span>}
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.panelTitle}>
            <button className="absolute inset-0 bg-black/60" aria-label={t.close} onClick={() => setOpen(false)} />
            <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-2xl border-t border-lantern-300/20 bg-[#14110e] p-5 pb-20">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-xs tracking-[0.2em] text-stone-500 uppercase">🗄️ {t.panelTitle}</p>
                <button onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-sm text-stone-400 hover:text-stone-100">
                  ✕ {t.close}
                </button>
              </div>
              <PanelBody />
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
