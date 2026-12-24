import { useState } from 'react'
import type { Lang } from '../content'
import { useLang } from '../i18n'

// A very short history of databases: each kind fixed the problems of the one before it.

interface Era {
  years: string
  emoji: string
  title: string
  problem: string
  fix: string
}

const eras: Record<Lang, Era[]> = {
  en: [
    { years: '1950s–60s', emoji: '📁', title: 'Files', problem: 'Every program kept its own files in its own format.', fix: 'Sharing data meant copying it, and the copies drifted apart.' },
    { years: '1960s–70s', emoji: '🌳', title: 'Hierarchical & network', problem: 'Data was shared, but stored as fixed trees or webs of pointers.', fix: 'To ask a new question you had to know — and program — the exact path through the data.' },
    { years: '1970 →', emoji: '📊', title: 'Relational', problem: 'Edgar F. Codd at IBM: store everything in simple tables, and ask for what you want, not how to find it.', fix: 'SQL grew out of this idea. Most business data still lives in relational databases today.' },
    { years: '1986 →', emoji: '🐘', title: 'PostgreSQL', problem: 'Started as a university research project.', fix: 'Today one of the most widely used databases in the world — the one you are learning.' },
    { years: '2000s →', emoji: '🧩', title: 'NoSQL', problem: 'Web companies with enormous traffic traded some relational guarantees for scale and flexibility.', fix: 'Document stores, key-value stores and more. Most companies today use both, each where it fits.' },
  ],
  tr: [
    { years: '1950–60’lar', emoji: '📁', title: 'Dosyalar', problem: 'Her program kendi dosyalarını kendi biçiminde tutuyordu.', fix: 'Veri paylaşmak kopyalamak demekti ve kopyalar birbirinden ayrışıyordu.' },
    { years: '1960–70’ler', emoji: '🌳', title: 'Hiyerarşik ve ağ', problem: 'Veri paylaşılıyordu ama sabit ağaçlar ya da işaretçi ağları olarak saklanıyordu.', fix: 'Yeni bir soru sormak için verinin içindeki yolu tam olarak bilmen ve programlaman gerekiyordu.' },
    { years: '1970 →', emoji: '📊', title: 'İlişkisel', problem: 'IBM’den Edgar F. Codd: her şeyi basit tablolarda sakla, soruları nasıl bulunacağını değil ne istediğini söyleyerek sor.', fix: 'SQL bu fikirden doğdu. İş dünyasındaki verinin çoğu bugün hâlâ ilişkisel veritabanlarında duruyor.' },
    { years: '1986 →', emoji: '🐘', title: 'PostgreSQL', problem: 'Bir üniversite araştırma projesi olarak başladı.', fix: 'Bugün dünyada en çok kullanılan veritabanlarından biri; senin öğrendiğin de bu.' },
    { years: '2000’ler →', emoji: '🧩', title: 'NoSQL', problem: 'Çok büyük trafiği olan web şirketleri, ölçek ve esneklik için ilişkisel garantilerin bir kısmından vazgeçti.', fix: 'Doküman depoları, anahtar-değer depoları ve daha fazlası. Bugün çoğu şirket ikisini de, her birini uygun olduğu yerde kullanıyor.' },
  ],
}

const labels: Record<Lang, { problem: string; fix: string }> = {
  en: { problem: 'The idea', fix: 'What it meant' },
  tr: { problem: 'Fikir', fix: 'Ne anlama geldi' },
}

export function Timeline() {
  const { lang } = useLang()
  const list = eras[lang]
  const [sel, setSel] = useState(2)
  const era = list[sel]

  return (
    <div className="not-prose my-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      {/* The line of eras; scrolls sideways on narrow screens. */}
      <div className="overflow-x-auto pb-1">
        <div className="relative flex min-w-[34rem] justify-between px-2 pt-1">
          <div className="absolute top-[1.65rem] right-8 left-8 h-px bg-gradient-to-r from-lantern-400/10 via-lantern-400/50 to-lantern-400/10" aria-hidden />
          {list.map((e, i) => (
            <button key={e.title} onClick={() => setSel(i)} aria-pressed={sel === i} className="group relative z-10 flex w-24 flex-col items-center gap-1.5 text-center">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full border text-xl transition-all duration-300 ${
                  sel === i
                    ? 'border-lantern-400 bg-lantern-400/25 shadow-[0_0_22px_rgb(245_166_35/0.4)]'
                    : 'border-white/15 bg-[#14110e] group-hover:border-lantern-400/50'
                }`}
              >
                {e.emoji}
              </span>
              <span className={`text-xs font-medium ${sel === i ? 'text-lantern-100' : 'text-stone-300'}`}>{e.title}</span>
              <span className="font-mono text-[0.625rem] text-stone-500">{e.years}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-lantern-400/25 bg-[#14110e] p-4">
        <p className="font-display text-lg text-stone-50">
          {era.emoji} {era.title} <span className="font-mono text-xs text-stone-500">· {era.years}</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-300">
          <span className="font-medium text-lantern-200">{labels[lang].problem}:</span> {era.problem}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-400">
          <span className="font-medium text-lantern-200/80">{labels[lang].fix}:</span> {era.fix}
        </p>
      </div>
    </div>
  )
}
