import { useState } from 'react'
import type { Page } from '../content'
import { useLang } from '../i18n'
import { useRunner } from '../runner'

// "Check my work": the challenge tasks that change data can be verified. Each check is a read-only
// SELECT in day.json that returns true when the task is done; it is asked of the learner's own
// database (the one they changed in the playground), so nothing here modifies anything.

const text = {
  en: {
    title: 'Check my work',
    hint: 'Do the tasks in the playground above, then press the button. Tasks that only read data (queries, error messages) you check yourself.',
    button: 'Check my work',
    checking: 'Checking…',
    done: (a: number, b: number) => `${a} of ${b} done`,
    all: '🏮 All of them are done — nice work!',
    notYet: 'Not yet',
    failed: 'The check itself failed',
  },
  tr: {
    title: 'Çalışmamı kontrol et',
    hint: 'Görevleri yukarıdaki deneme alanında yap, sonra düğmeye bas. Yalnızca veri okuyan görevleri (sorgular, hata mesajları) kendin kontrol edersin.',
    button: 'Çalışmamı kontrol et',
    checking: 'Kontrol ediliyor…',
    done: (a: number, b: number) => `${b} görevden ${a}’i tamam`,
    all: '🏮 Hepsi tamam, tebrikler!',
    notYet: 'Henüz değil',
    failed: 'Kontrolün kendisi çalışmadı',
  },
}

export function Checks({ page }: { page: Page }) {
  const { lang } = useLang()
  const c = text[lang]
  const runner = useRunner()
  const items = page.checks ?? []
  const [results, setResults] = useState<(boolean | null)[] | null>(null)
  const [busy, setBusy] = useState(false)

  if (!runner || items.length === 0) return null

  const run = async () => {
    setBusy(true)
    const out: (boolean | null)[] = []
    for (const item of items) out.push(await runner.check(item.sql))
    setResults(out)
    setBusy(false)
  }
  const doneCount = results?.filter(r => r === true).length ?? 0

  return (
    <div className="not-prose my-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-medium text-stone-100">{c.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">{c.hint}</p>

      <div className="mt-3 space-y-1.5" aria-live="polite">
        {items.map((item, i) => {
          const r = results?.[i]
          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm leading-snug ${
                r === true ? 'border-emerald-400/40 bg-emerald-400/[0.07] text-emerald-100' : r === null ? 'border-rose-400/30 bg-rose-500/[0.06] text-stone-200' : 'border-white/10 text-stone-300'
              }`}
            >
              <span className="mt-px w-4 shrink-0 text-center" aria-hidden>
                {r === true ? '✓' : r === null ? '⚠' : results ? '○' : '·'}
              </span>
              <span className="flex-1">{item.label[lang]}</span>
              {results && r === false && <span className="shrink-0 text-xs text-stone-500">{c.notYet}</span>}
              {results && r === null && <span className="shrink-0 text-xs text-rose-300">{c.failed}</span>}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          onClick={run}
          disabled={busy || runner.running !== null}
          className="rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 transition-colors hover:bg-lantern-300 disabled:opacity-60"
        >
          {busy ? c.checking : `✓ ${c.button}`}
        </button>
        {results && (
          <span className="text-xs text-stone-400">{doneCount === items.length ? c.all : c.done(doneCount, items.length)}</span>
        )}
      </div>
    </div>
  )
}
