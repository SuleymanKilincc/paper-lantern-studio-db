import { useState } from 'react'
import type { Lang } from '../content'
import { useLang } from '../i18n'

// The "two questions" method for cardinality: pick a pair, answer both directions with yes or no,
// and see which kind of relationship those answers make and whether they match the studio's rules.

type Words = Record<Lang, string>
type Kind = '1:1' | '1:N' | 'M:N'

interface Pair {
  a: Words
  b: Words
  questions: [Words, Words]
  rule: [boolean, boolean] // the studio's answers to the two questions
  why: Words
}

const pairs: Pair[] = [
  {
    a: { en: 'Department', tr: 'Departman' },
    b: { en: 'Employee', tr: 'Çalışan' },
    questions: [
      { en: 'Can one department have many employees?', tr: 'Bir departmanda birçok çalışan olabilir mi?' },
      { en: 'Can one employee work in many departments?', tr: 'Bir çalışan birçok departmanda çalışabilir mi?' },
    ],
    rule: [true, false],
    why: { en: 'Everybody belongs to exactly one department.', tr: 'Herkes tam olarak bir departmana bağlıdır.' },
  },
  {
    a: { en: 'Job', tr: 'Unvan' },
    b: { en: 'Employee', tr: 'Çalışan' },
    questions: [
      { en: 'Can many employees hold the same job?', tr: 'Birçok çalışan aynı unvanda olabilir mi?' },
      { en: 'Can one employee hold many jobs?', tr: 'Bir çalışanın birçok unvanı olabilir mi?' },
    ],
    rule: [true, false],
    why: { en: 'In our studio a person has one job; a job is shared.', tr: 'Stüdyomuzda bir kişinin tek unvanı var; unvanı ise paylaşabilirler.' },
  },
  {
    a: { en: 'Employee', tr: 'Çalışan' },
    b: { en: 'Parking space', tr: 'Park yeri' },
    questions: [
      { en: 'Can one employee have many parking spaces?', tr: 'Bir çalışanın birçok park yeri olabilir mi?' },
      { en: 'Can one parking space belong to many employees?', tr: 'Bir park yeri birçok çalışana ait olabilir mi?' },
    ],
    rule: [false, false],
    why: { en: 'One person, one space; one space, one person.', tr: 'Bir kişiye bir yer; bir yer tek kişiye.' },
  },
  {
    a: { en: 'Employee', tr: 'Çalışan' },
    b: { en: 'Game', tr: 'Oyun' },
    questions: [
      { en: 'Can one employee work on many games?', tr: 'Bir çalışan birçok oyunda çalışabilir mi?' },
      { en: 'Can one game have many employees?', tr: 'Bir oyunda birçok çalışan olabilir mi?' },
    ],
    rule: [true, true],
    why: { en: 'Hana draws for two games, and each game needs a team.', tr: 'Hana iki oyuna birden çiziyor ve her oyunun bir ekibi var.' },
  },
]

const text = {
  en: {
    title: 'Two questions decide it',
    yes: 'Yes',
    no: 'No',
    waiting: 'Answer both questions.',
    match: '✓ That is the studio’s rule.',
    differ: 'The studio decided differently:',
    build: {
      '1:1': 'Stored as a foreign key that is also UNIQUE (Day 9).',
      '1:N': 'Stored as a foreign key on the “many” side.',
      'M:N': 'Needs a third table in between (Day 9).',
    } as Record<Kind, string>,
  },
  tr: {
    title: 'İki soru karar verir',
    yes: 'Evet',
    no: 'Hayır',
    waiting: 'İki soruyu da yanıtla.',
    match: '✓ Stüdyonun kuralı bu.',
    differ: 'Stüdyo farklı karar verdi:',
    build: {
      '1:1': 'Aynı zamanda UNIQUE olan bir yabancı anahtarla saklanır (9. Gün).',
      '1:N': '“Çok” tarafındaki bir yabancı anahtarla saklanır.',
      'M:N': 'Arada üçüncü bir tablo gerekir (9. Gün).',
    } as Record<Kind, string>,
  },
}

/** A box–line–box sketch with a bar ("one") or a crow's foot ("many") at each end. */
function Sketch({ a, b, manyA, manyB }: { a: string; b: string; manyA: boolean; manyB: boolean }) {
  const end = (x: number, dir: 1 | -1, many: boolean) =>
    many ? <path d={`M${x + dir * 16} 28 L${x} 18 M${x + dir * 16} 28 L${x} 38`} /> : <path d={`M${x + dir * 10} 19 L${x + dir * 10} 37`} />
  return (
    <svg viewBox="0 0 360 56" className="mx-auto w-full max-w-sm" role="img" aria-label={`${a} ${manyA ? 'N' : '1'} — ${manyB ? 'N' : '1'} ${b}`}>
      <rect x="1" y="10" width="110" height="36" rx="6" className="fill-white/[0.03] stroke-white/20" />
      <rect x="249" y="10" width="110" height="36" rx="6" className="fill-white/[0.03] stroke-white/20" />
      <text x="56" y="33" textAnchor="middle" className="fill-stone-100 text-[0.8125rem]">{a}</text>
      <text x="304" y="33" textAnchor="middle" className="fill-stone-100 text-[0.8125rem]">{b}</text>
      <g className="fill-none stroke-lantern-300" strokeWidth="1.8">
        <path d="M111 28 L249 28" />
        {end(111, 1, manyA)}
        {end(249, -1, manyB)}
      </g>
      <text x="136" y="16" textAnchor="middle" className="fill-stone-400 font-mono text-[0.6875rem]">{manyA ? (manyB ? 'M' : 'N') : '1'}</text>
      <text x="224" y="16" textAnchor="middle" className="fill-stone-400 font-mono text-[0.6875rem]">{manyB ? 'N' : '1'}</text>
    </svg>
  )
}

export function Cardinality() {
  const { lang } = useLang()
  const c = text[lang]
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null])
  const pair = pairs[index]
  const [first, second] = answers
  const done = first !== null && second !== null
  const kind: Kind | null = !done ? null : first && second ? 'M:N' : first || second ? '1:N' : '1:1'
  const match = done && first === pair.rule[0] && second === pair.rule[1]

  const choose = (i: number) => {
    setIndex(i)
    setAnswers([null, null])
  }
  const button = (on: boolean) =>
    `rounded-lg border px-3 py-1.5 text-xs transition-colors ${on ? 'border-lantern-400 bg-lantern-400/15 text-lantern-200' : 'border-white/10 text-stone-300 hover:border-lantern-400/50'}`

  // The first question counts how many B one A may have, the second how many A one B may have.
  return (
    <div className="not-prose my-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="font-medium text-stone-100">{c.title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {pairs.map((p, i) => (
          <button key={i} onClick={() => choose(i)} aria-pressed={i === index} className={button(i === index)}>
            {p.a[lang]} – {p.b[lang]}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {pair.questions.map((q, n) => (
          <div key={`${index}-${n}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] px-3 py-2">
            <span className="text-sm text-stone-200">
              {n + 1}. {q[lang]}
            </span>
            <span className="flex gap-1.5">
              {[true, false].map(v => (
                <button key={String(v)} aria-pressed={answers[n] === v} onClick={() => setAnswers(a => a.map((x, i) => (i === n ? v : x)))} className={button(answers[n] === v)}>
                  {v ? c.yes : c.no}
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4" aria-live="polite">
        {kind === null ? (
          <p className="text-xs text-stone-500">{c.waiting}</p>
        ) : (
          <div className="space-y-2">
            <p className="text-center font-mono text-2xl text-lantern-300">{kind === '1:N' && second ? 'N:1' : kind}</p>
            <Sketch a={pair.a[lang]} b={pair.b[lang]} manyA={second === true} manyB={first === true} />
            <p className="text-center text-xs text-stone-400">{c.build[kind]}</p>
            <p className={`rounded-lg px-3 py-2 text-sm ${match ? 'bg-emerald-500/[0.08] text-emerald-100' : 'bg-rose-500/[0.07] text-stone-200'}`}>
              {match ? c.match : c.differ} {pair.why[lang]}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
