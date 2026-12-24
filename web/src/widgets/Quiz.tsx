import { useState } from 'react'
import type { Page } from '../content'
import { useLang } from '../i18n'

// The "Think about it" questions as multiple choice with instant feedback: pick an answer first,
// then see whether it is right and why. The questions live in the day's day.json.

const text = {
  en: { correct: 'Correct!', wrong: 'Not quite.', again: 'Try again', score: (a: number, b: number) => `${a} of ${b} correct on the first try`, pick: 'Pick one answer.' },
  tr: { correct: 'Doğru!', wrong: 'Pek değil.', again: 'Tekrar dene', score: (a: number, b: number) => `${b} sorudan ${a}’i ilk denemede doğru`, pick: 'Bir cevap seç.' },
}

export function Quiz({ page }: { page: Page }) {
  const { lang } = useLang()
  const c = text[lang]
  const items = page.quiz ?? []
  const [picked, setPicked] = useState<(number | null)[]>(() => items.map(() => null))
  const [first, setFirst] = useState<(boolean | null)[]>(() => items.map(() => null)) // right on the first try?

  if (items.length === 0) return null

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return
    setPicked(p => p.map((v, i) => (i === qi ? oi : v)))
    setFirst(f => f.map((v, i) => (i === qi && v === null ? oi === items[qi].answer : v)))
  }
  const retry = (qi: number) => setPicked(p => p.map((v, i) => (i === qi ? null : v)))
  const answered = first.filter(v => v !== null).length
  const right = first.filter(v => v === true).length

  return (
    <div className="not-prose my-5 space-y-4">
      {items.map((q, qi) => {
        const sel = picked[qi]
        const ok = sel === q.answer
        return (
          <div key={qi} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-[0.9375rem] leading-snug font-medium text-stone-100">
              {qi + 1}. {q.question[lang]}
            </p>
            <div className="mt-3 grid gap-2" role="radiogroup" aria-label={q.question[lang]}>
              {q.options.map((o, oi) => {
                const isAnswer = oi === q.answer
                const state =
                  sel === null
                    ? 'border-white/10 bg-white/[0.02] text-stone-200 hover:border-lantern-400/50 hover:bg-white/[0.05]'
                    : isAnswer
                      ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-100'
                      : sel === oi
                        ? 'border-rose-400/60 bg-rose-500/10 text-rose-100'
                        : 'border-white/[0.06] bg-transparent text-stone-500'
                return (
                  <button
                    key={oi}
                    role="radio"
                    aria-checked={sel === oi}
                    onClick={() => choose(qi, oi)}
                    disabled={sel !== null}
                    className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-sm leading-snug transition-colors disabled:cursor-default ${state}`}
                  >
                    <span className="mt-px font-mono text-xs text-stone-500">{String.fromCharCode(65 + oi)}</span>
                    <span className="flex-1">{o[lang]}</span>
                    {sel !== null && isAnswer && <span aria-hidden>✓</span>}
                    {sel === oi && !isAnswer && <span aria-hidden>✗</span>}
                  </button>
                )
              })}
            </div>
            {sel !== null && (
              <div className={`mt-3 rounded-lg px-3 py-2.5 text-sm leading-relaxed ${ok ? 'bg-emerald-500/[0.08] text-emerald-100' : 'bg-rose-500/[0.07] text-stone-200'}`}>
                <p className="font-medium">{ok ? `✓ ${c.correct}` : `✗ ${c.wrong}`}</p>
                <p className="mt-1 text-stone-300">{q.explanation[lang]}</p>
                {!ok && (
                  <button onClick={() => retry(qi)} className="mt-2 text-xs text-lantern-300 underline underline-offset-2 hover:text-lantern-200">
                    ↺ {c.again}
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
      <p className="text-xs text-stone-500" aria-live="polite">
        {answered === items.length ? `🏮 ${c.score(right, items.length)}` : c.pick}
      </p>
    </div>
  )
}
