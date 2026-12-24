import { useState } from 'react'
import { Avatar } from '../characters'
import type { Lang } from '../content'
import { useLang } from '../i18n'

// Two people add one programmer each to the same number. In a shared spreadsheet the last
// save overwrites the other's work (a "lost update"); in a database each change is applied to
// the current value. This is a simulation of the idea, not a real database (Days 23-24 do that).

const START = 3
type Mode = 'excel' | 'db'
type Who = 'emre' | 'marek'
interface Person {
  copy: number // the number on this person's screen
  hired: boolean
  saved: boolean
}
const fresh = (): Record<Who, Person> => ({
  emre: { copy: START, hired: false, saved: false },
  marek: { copy: START, hired: false, saved: false },
})

const SQL = "UPDATE departments SET team_size = team_size + 1 WHERE department_name = 'Programming';"

const text: Record<Lang, Record<string, string>> = {
  en: {
    intro: 'Emre and Marek each hire one more programmer at the same moment. The team has 3 programmers, so it should end up with 5. Try it:',
    excel: '📄 Shared spreadsheet',
    db: '🗄️ Database',
    file: 'Team.xlsx — your copy',
    row: 'Programming · team size',
    hire: '+1 programmer',
    save: '💾 Save the file',
    saved: 'Saved',
    run: 'Run the statement',
    ran: 'Done',
    shared: 'The shared file says',
    sharedDb: 'The database says',
    expected: 'It should be',
    start: 'Both of you: add a programmer first, then save.',
    startDb: 'Both of you: press the button once.',
    wait: 'Waiting for the other person…',
    lost: 'One hire disappeared! Each person saved the number they had on their own screen, so the last save overwrote the other’s work. This is a “lost update” — Day 24 shows how a database prevents it.',
    kept: 'Both hires are kept. The database applies each change to the current number, one after another, instead of replacing it with a stale copy.',
    reset: 'Start over',
    you: 'on screen',
  },
  tr: {
    intro: 'Emre ve Marek aynı anda birer programcı daha işe alıyor. Ekipte 3 programcı var, yani sonuç 5 olmalı. Dene:',
    excel: '📄 Ortak Excel dosyası',
    db: '🗄️ Veritabanı',
    file: 'Takim.xlsx — senin kopyan',
    row: 'Programming · ekip büyüklüğü',
    hire: '+1 programcı',
    save: '💾 Dosyayı kaydet',
    saved: 'Kaydedildi',
    run: 'Komutu çalıştır',
    ran: 'Tamam',
    shared: 'Ortak dosyada yazan',
    sharedDb: 'Veritabanında yazan',
    expected: 'Olması gereken',
    start: 'İkiniz de: önce bir programcı ekleyin, sonra kaydedin.',
    startDb: 'İkiniz de: düğmeye bir kez basın.',
    wait: 'Diğer kişi bekleniyor…',
    lost: 'Bir işe alım kayboldu! Her ikisi de kendi ekranındaki sayıyı kaydetti; son kaydeden diğerinin emeğinin üstüne yazdı. Buna “kayıp güncelleme” denir; 24. Gün veritabanının bunu nasıl önlediğini gösteriyor.',
    kept: 'İki işe alım da korundu. Veritabanı her değişikliği, eski bir kopyayla değiştirmek yerine o anki sayıya sırayla uygular.',
    reset: 'Baştan başla',
    you: 'ekranda',
  },
}

export function ExcelVsDb() {
  const { lang } = useLang()
  const t = text[lang]
  const [mode, setMode] = useState<Mode>('excel')
  const [shared, setShared] = useState(START)
  const [people, setPeople] = useState(fresh)

  const reset = (next: Mode = mode) => {
    setMode(next)
    setShared(START)
    setPeople(fresh())
  }

  const hire = (who: Who) => {
    if (people[who].hired) return
    if (mode === 'excel') setPeople(p => ({ ...p, [who]: { ...p[who], copy: p[who].copy + 1, hired: true } }))
    else {
      setShared(s => s + 1)
      setPeople(p => ({ ...p, [who]: { ...p[who], hired: true } }))
    }
  }
  const save = (who: Who) => {
    setShared(people[who].copy)
    setPeople(p => ({ ...p, [who]: { ...p[who], saved: true } }))
  }

  const hires = Number(people.emre.hired) + Number(people.marek.hired)
  const expected = START + hires
  const finished = mode === 'excel' ? people.emre.saved && people.marek.saved : hires === 2
  const message = !finished
    ? hires === 0
      ? mode === 'excel'
        ? t.start
        : t.startDb
      : t.wait
    : shared === expected
      ? t.kept
      : t.lost
  const bad = finished && shared !== expected

  const screen = (who: Who, name: 'Emre' | 'Marek') => {
    const p = people[who]
    return (
      <div className="rounded-xl border border-white/10 bg-[#14110e] p-3">
        <div className="mb-2 flex items-center gap-2">
          <Avatar who={name} size={28} />
          <span className="text-sm font-medium text-stone-200">{name}</span>
        </div>
        {mode === 'excel' ? (
          <>
            <p className="font-mono text-[0.6875rem] text-stone-500">{t.file}</p>
            <div className="mt-1.5 flex items-center justify-between rounded-md border border-emerald-400/25 bg-emerald-400/[0.05] px-3 py-2">
              <span className="text-xs text-stone-400">{t.row}</span>
              <span className="font-mono text-2xl font-semibold text-stone-50 tabular-nums" aria-label={`${p.copy} ${t.you}`}>
                {p.copy}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                onClick={() => hire(who)}
                disabled={p.hired}
                className="rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 hover:bg-lantern-300 disabled:opacity-40"
              >
                {t.hire}
              </button>
              <button
                onClick={() => save(who)}
                disabled={!p.hired || p.saved}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-stone-200 hover:border-white/30 disabled:opacity-40"
              >
                {p.saved ? `✓ ${t.saved}` : t.save}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="font-mono text-[0.6875rem] leading-relaxed break-words text-lantern-200/90">{SQL}</p>
            <button
              onClick={() => hire(who)}
              disabled={p.hired}
              className="mt-2 rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 hover:bg-lantern-300 disabled:opacity-40"
            >
              {p.hired ? `✓ ${t.ran}` : `▶ ${t.run}`}
            </button>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="not-prose my-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <p className="text-sm text-stone-300">{t.intro}</p>

      <div className="mt-3 inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-xs" role="group">
        {(['excel', 'db'] as const).map(m => (
          <button
            key={m}
            onClick={() => reset(m)}
            aria-pressed={mode === m}
            className={`rounded-md px-3 py-1.5 transition-colors ${mode === m ? 'bg-lantern-400 font-medium text-stone-950' : 'text-stone-400 hover:text-stone-100'}`}
          >
            {t[m]}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {screen('emre', 'Emre')}
        {screen('marek', 'Marek')}
      </div>

      <div className={`mt-4 rounded-xl border px-4 py-3 transition-colors ${finished ? (bad ? 'border-rose-400/40 bg-rose-500/[0.08]' : 'border-emerald-400/40 bg-emerald-500/[0.08]') : 'border-white/10 bg-white/[0.02]'}`}>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <p className="text-sm text-stone-300">
            {mode === 'excel' ? t.shared : t.sharedDb}: <span className="font-mono text-2xl font-semibold text-stone-50 tabular-nums">{shared}</span>
          </p>
          {hires > 0 && (
            <p className="text-sm text-stone-400">
              {t.expected}: <span className="font-mono text-lg text-stone-200 tabular-nums">{expected}</span>
            </p>
          )}
        </div>
        <p className={`mt-1.5 text-sm leading-relaxed ${finished ? (bad ? 'text-rose-200' : 'text-emerald-200') : 'text-stone-400'}`}>{message}</p>
      </div>

      <button onClick={() => reset()} className="mt-3 text-xs text-stone-400 underline underline-offset-2 hover:text-stone-200">
        ↺ {t.reset}
      </button>
    </div>
  )
}
