import type { Lang } from '../content'
import { useLang } from '../i18n'

// "Where are databases used?" as five cards, each with the tables it would keep.

interface Sector {
  emoji: string
  title: string
  text: string
  tables: string[]
}

const sectors: Record<Lang, Sector[]> = {
  en: [
    { emoji: '🏦', title: 'Banks', text: 'Every account and every transfer. Losing a single row is not acceptable.', tables: ['accounts', 'customers', 'transfers'] },
    { emoji: '🏥', title: 'Hospitals', text: 'Patients, appointments, prescriptions.', tables: ['patients', 'appointments', 'prescriptions'] },
    { emoji: '🛒', title: 'Online shops', text: 'Products, stock, orders, payments.', tables: ['products', 'orders', 'payments'] },
    { emoji: '📱', title: 'Your phone', text: 'Contacts and messages live in a small database on the phone itself.', tables: ['contacts', 'messages'] },
    { emoji: '🎮', title: 'A game studio', text: 'Not one database but several, each chosen for its job — see the table below.', tables: ['employees', 'projects', 'players'] },
  ],
  tr: [
    { emoji: '🏦', title: 'Bankalar', text: 'Her hesap ve her para transferi. Tek bir satırın kaybolması bile kabul edilemez.', tables: ['accounts', 'customers', 'transfers'] },
    { emoji: '🏥', title: 'Hastaneler', text: 'Hastalar, randevular, reçeteler.', tables: ['patients', 'appointments', 'prescriptions'] },
    { emoji: '🛒', title: 'Online mağazalar', text: 'Ürünler, stok, siparişler, ödemeler.', tables: ['products', 'orders', 'payments'] },
    { emoji: '📱', title: 'Telefonun', text: 'Rehberin ve mesajların telefonun içindeki küçük bir veritabanında durur.', tables: ['contacts', 'messages'] },
    { emoji: '🎮', title: 'Bir oyun stüdyosu', text: 'Tek bir veritabanı değil, her biri kendi işine göre seçilmiş birkaçı; aşağıdaki tabloya bak.', tables: ['employees', 'projects', 'players'] },
  ],
}

const label: Record<Lang, string> = { en: 'Typical tables', tr: 'Tipik tablolar' }

export function SectorCards() {
  const { lang } = useLang()
  return (
    <div className="not-prose my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sectors[lang].map(s => (
        <div
          key={s.title}
          className="group rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-all hover:-translate-y-0.5 hover:border-lantern-400/40 hover:bg-white/[0.04]"
        >
          <p className="text-2xl" aria-hidden>
            {s.emoji}
          </p>
          <p className="mt-1.5 font-medium text-stone-100">{s.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-400">{s.text}</p>
          <p className="mt-3 text-[0.6875rem] tracking-wide text-stone-500 uppercase">{label[lang]}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {s.tables.map(tb => (
              <span key={tb} className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[0.6875rem] text-lantern-200/90">
                {tb}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
