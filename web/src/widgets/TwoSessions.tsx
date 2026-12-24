import { useState, type ReactNode } from 'react'
import type { ExtraProps } from 'react-markdown'
import { useLang } from '../i18n'

// Two people, two database sessions, one step at a time. The browser database has a single
// connection, so the steps were recorded on a real PostgreSQL. The README holds them as a plain
// Markdown table (session A | session B | what happens), which GitHub shows as it is; this widget
// reads the same table and plays it row by row.

type Node = NonNullable<ExtraProps['node']>
type Child = Node['children'][number]

const text = {
  en: { next: 'Next step', back: 'Back', restart: 'Start over', all: 'Show all', step: 'Step', recorded: 'Recorded on a real PostgreSQL with two connections.', start: 'Press “Next step” to begin.' },
  tr: { next: 'Sonraki adım', back: 'Geri', restart: 'Başa dön', all: 'Hepsini göster', step: 'Adım', recorded: 'Gerçek bir PostgreSQL’de iki bağlantıyla kaydedildi.', start: 'Başlamak için “Sonraki adım”a bas.' },
}

function elements(node: Child | Node, tag: string): Node[] {
  if (node.type !== 'element') return []
  if (node.tagName === tag) return [node]
  return node.children.flatMap(c => elements(c, tag))
}

function inline(node: Child, key: number): ReactNode {
  if (node.type === 'text') return node.value
  if (node.type !== 'element') return null
  const inner = node.children.map(inline)
  if (node.tagName === 'code') return <code key={key}>{inner}</code>
  if (node.tagName === 'br') return <br key={key} />
  if (node.tagName === 'strong') return <strong key={key}>{inner}</strong>
  if (node.tagName === 'em') return <em key={key}>{inner}</em>
  return <span key={key}>{inner}</span>
}

export function TwoSessions({ node, children }: ExtraProps & { children?: ReactNode }) {
  const { lang } = useLang()
  const c = text[lang]
  const [shown, setShown] = useState(0)

  const rows = node ? elements(node, 'tr').map(tr => tr.children.filter((x): x is Node => x.type === 'element')) : []
  const [head, ...steps] = rows
  // no table to play: show the block as written rather than nothing
  if (!head || steps.length === 0) return <div>{children}</div>
  const cell = (cells: Node[], i: number) => cells[i]?.children.map(inline)
  const filled = (cells: Node[], i: number) => (cells[i]?.children.length ?? 0) > 0
  const button = 'rounded-md border border-stone-700 px-3 py-1.5 text-sm text-stone-200 hover:border-lantern-400 disabled:cursor-default disabled:opacity-40 disabled:hover:border-stone-700'

  return (
    <div className="my-6 rounded-xl border border-stone-800 bg-stone-900/60 p-3 sm:p-4">
      <div className="grid grid-cols-2 gap-2 text-xs font-semibold tracking-wide">
        <div className="text-lantern-300">{cell(head, 0)}</div>
        <div className="text-sky-300">{cell(head, 1)}</div>
      </div>
      <div className="mt-2 grid gap-1.5" aria-live="polite">
        {shown === 0 && <p className="m-0 py-2 text-sm text-stone-400">{c.start}</p>}
        {steps.slice(0, shown).map((cells, i) => (
          <div key={i} className="grid grid-cols-2 gap-2">
            {[0, 1].map(side => (
              <div
                key={side}
                className={`min-w-0 break-words rounded-md px-2 py-1.5 text-[0.8125rem] leading-relaxed ${
                  filled(cells, side) ? (i === shown - 1 ? 'bg-stone-800 ring-1 ring-lantern-400/60' : 'bg-stone-800/60') : ''
                }`}
              >
                {cell(cells, side)}
              </div>
            ))}
          </div>
        ))}
      </div>
      {shown > 0 && (
        <p className="mb-0 mt-3 border-l-2 border-lantern-400 pl-3 text-sm text-stone-200">
          {c.step} {shown}/{steps.length}. {cell(steps[shown - 1], 2)}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={button} disabled={shown === steps.length} onClick={() => setShown(shown + 1)}>{c.next}</button>
        <button type="button" className={button} disabled={shown === 0} onClick={() => setShown(shown - 1)}>{c.back}</button>
        <button type="button" className={button} disabled={shown === 0} onClick={() => setShown(0)}>{c.restart}</button>
        <button type="button" className={button} disabled={shown === steps.length} onClick={() => setShown(steps.length)}>{c.all}</button>
      </div>
      <p className="mb-0 mt-2 text-xs text-stone-500">{c.recorded}</p>
    </div>
  )
}
