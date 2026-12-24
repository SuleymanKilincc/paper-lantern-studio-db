import { useState } from 'react'
import type { Lang } from '../content'
import { useLang } from '../i18n'

// Data -> information -> knowledge -> wisdom, as a pyramid the learner climbs from the bottom.
// The same example runs through all four steps, so the change from raw fact to decision is visible.

interface Layer {
  emoji: string
  name: string
  chips?: string[]
  text?: string
  note: string
  database?: boolean
}

const content: Record<Lang, { hint: string; db: string; next: string; prev: string; layers: Layer[] }> = {
  en: {
    hint: 'Click the layers from the bottom up.',
    db: '🗄️ This is the database’s job: keep data together with its meaning.',
    next: 'Next layer',
    prev: 'Back',
    layers: [
      {
        emoji: '🧱',
        name: 'Data',
        chips: ['42', 'Ayşe', '2026-11-02'],
        note: 'Raw facts. On their own they mean nothing: is 42 an age, a price, a level?',
        database: true,
      },
      {
        emoji: '📖',
        name: 'Information',
        text: 'Ayşe reached level 42 on 2 November.',
        note: 'Context was added: which player, which level, which date. The same facts, now with meaning.',
        database: true,
      },
      {
        emoji: '🔍',
        name: 'Knowledge',
        text: 'Most players stop playing around level 40.',
        note: 'A pattern found across thousands of pieces of information.',
      },
      {
        emoji: '🏮',
        name: 'Wisdom',
        text: 'Let’s make level 40 a little easier.',
        note: 'A decision based on the knowledge.',
      },
    ],
  },
  tr: {
    hint: 'Katmanlara alttan yukarı doğru tıkla.',
    db: '🗄️ Veritabanının işi bu: veriyi anlamıyla birlikte saklamak.',
    next: 'Sonraki katman',
    prev: 'Geri',
    layers: [
      {
        emoji: '🧱',
        name: 'Veri',
        chips: ['42', 'Ayşe', '2026-11-02'],
        note: 'Ham gerçekler. Tek başlarına hiçbir şey ifade etmezler: 42 bir yaş mı, fiyat mı, seviye mi?',
        database: true,
      },
      {
        emoji: '📖',
        name: 'Enformasyon',
        text: 'Ayşe 2 Kasım’da 42. seviyeye ulaştı.',
        note: 'Bağlam eklendi: hangi oyuncu, hangi seviye, hangi tarih. Aynı gerçekler, şimdi anlamlarıyla.',
        database: true,
      },
      {
        emoji: '🔍',
        name: 'Bilgi',
        text: 'Oyuncuların çoğu 40. seviye civarında oyunu bırakıyor.',
        note: 'Binlerce enformasyonda bulunan bir örüntü.',
      },
      {
        emoji: '🏮',
        name: 'Bilgelik',
        text: '40. seviyeyi biraz kolaylaştıralım.',
        note: 'Bilgiye dayanan bir karar.',
      },
    ],
  },
}

export function Dikw() {
  const { lang } = useLang()
  const c = content[lang]
  const [sel, setSel] = useState(0) // 0 = data (bottom) … 3 = wisdom (top)
  const layer = c.layers[sel]

  return (
    <div className="not-prose my-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <p className="mb-4 text-xs text-stone-500">{c.hint}</p>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center">
        {/* The pyramid: wisdom at the top, data at the bottom. Layers up to the chosen one are lit. */}
        <div className="flex flex-col items-center gap-1.5" role="group" aria-label="DIKW">
          {[...c.layers.keys()].reverse().map(i => {
            const lit = i <= sel
            return (
              <button
                key={i}
                onClick={() => setSel(i)}
                aria-pressed={sel === i}
                style={{ width: `${100 - i * 20}%` }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-2.5 text-sm font-medium transition-all duration-300 ${
                  sel === i
                    ? 'border-lantern-400 bg-lantern-400/20 text-lantern-100 shadow-[0_0_26px_rgb(245_166_35/0.3)]'
                    : lit
                      ? 'border-lantern-400/40 bg-lantern-400/[0.08] text-lantern-200'
                      : 'border-white/10 bg-white/[0.02] text-stone-500 hover:border-white/25 hover:text-stone-300'
                }`}
              >
                <span aria-hidden>{c.layers[i].emoji}</span>
                {c.layers[i].name}
              </button>
            )
          })}
        </div>

        <div className="min-h-[11rem] rounded-xl border border-lantern-400/25 bg-[#14110e] p-4">
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-lantern-300/80 uppercase">
            {sel + 1} / {c.layers.length} · {layer.name}
          </p>
          {layer.chips ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {layer.chips.map(chip => (
                <span key={chip} className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-lg text-stone-100">
                  {chip}
                </span>
              ))}
            </div>
          ) : (
            <p className="font-display mt-3 text-xl leading-snug text-stone-50">{layer.text}</p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-stone-400">{layer.note}</p>
          {layer.database && <p className="mt-2 text-xs text-lantern-200/80">{c.db}</p>}
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setSel(s => Math.max(0, s - 1))}
              disabled={sel === 0}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-stone-300 hover:border-white/25 disabled:opacity-40"
            >
              ← {c.prev}
            </button>
            <button
              onClick={() => setSel(s => Math.min(c.layers.length - 1, s + 1))}
              disabled={sel === c.layers.length - 1}
              className="rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 hover:bg-lantern-300 disabled:opacity-40"
            >
              {c.next} →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
