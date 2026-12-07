import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Lang } from './content'

// Only the site's own interface lives here. Lesson text comes from days/*/README*.md.
const strings = {
  en: {
    tagline: 'Learn databases in 30 days',
    heroEyebrow: 'Paper Lantern Studio · PostgreSQL',
    heroText:
      'Grow the database of a small game studio, one day at a time. Every day starts with a real problem at the studio, explains the idea behind it, and only then shows the SQL — which you can run right here, in your browser.',
    start: 'Start with Day 0',
    github: 'GitHub',
    featTheory: 'Theory first',
    featTheoryText: 'Why databases are designed the way they are. Code only as much as the idea needs.',
    featBrowser: 'Real PostgreSQL in your browser',
    featBrowserText: 'Nothing to install. Every SQL block has a Run button, and you can write your own queries.',
    featChallenge: 'Optional challenges',
    featChallengeText: 'Each day ends with a challenge for anyone who wants hands-on practice.',
    days: 'Days',
    week: 'Week',
    weeks: { 0: 'The big picture', 1: 'Foundations', 2: 'Design', 3: 'Asking questions', 4: 'The real world' } as Record<number, string>,
    day: 'Day',
    moreSoon: 'More days are on the way.',
    allDays: 'All days',
    prev: 'Previous',
    next: 'Next',
    concepts: 'Concepts',
    dbIntro: 'This page runs a real PostgreSQL in your browser. It starts where the previous day ended, and your progress is kept if you reload.',
    dbIdle: 'Not started',
    dbReady: 'Running',
    reset: 'Reset',
    resetDone: 'Database reset to the start of this day.',
    run: 'Run',
    running: 'Running…',
    starting: 'Starting PostgreSQL in your browser…',
    rows: (n: number) => (n === 1 ? '1 row' : `${n} rows`),
    noRows: 'No rows.',
    grid: (r: number, c: number) => `${r} ${r === 1 ? 'row' : 'rows'} × ${c} ${c === 1 ? 'column' : 'columns'} = ${r * c} values`,
    anatomy: (r: number, col: string) => `Row ${r} = one record · column “${col}” = one attribute · the cell = one value`,
    errorTitle: 'PostgreSQL says:',
    errorTip: 'Errors are part of learning: the message usually says exactly what went wrong.',
    playground: 'Try it yourself',
    playgroundText: 'Write any SQL and run it against this day’s database. Ctrl + Enter runs it.',
    playgroundPlaceholder: 'SELECT * FROM departments;',
    builtBy: 'Built by',
    language: 'Language',
    notFound: 'This day does not exist yet.',
    home: 'Home',
    runAll: 'Run all steps',
    runAllHint: 'Starts the day fresh and runs every step in order.',
    playgroundEmpty: 'The database has no tables yet — run the steps above first, or',
    panelTitle: 'Database',
    panelIdle: 'Starts when you press Run.',
    panelEmpty: 'No tables yet.',
    close: 'Close',
    hoverHint: 'hover over a cell',
    tapHint: 'tap a cell',
    appendix: 'Appendix',
    menu: 'Days',
    dayLabel: (n: number) => `Day ${n}`,
    saved: 'Your progress on this day is saved in this browser.',
    backToSite: 'Back to my portfolio',
    legendNew: 'new',
    legendChanged: 'changed',
    legendRemoved: 'removed',
    emptyTable: 'No rows yet.',
    moreRows: (n: number) => `+ ${n} more ${n === 1 ? 'row' : 'rows'}`,
    primaryKey: 'primary key',
    rules: 'Rules',
    relationships: 'Relationships (foreign keys)',
    noPrimaryKey: '🔑 No primary key yet — Day 4 adds one.',
    tableCount: (n: number) => (n === 1 ? '1 table' : `${n} tables`),
    lightLantern: (n: number) => `Light the lantern — I finished Day ${n}`,
    lanternLit: (n: number) => `Day ${n} complete — its lantern is lit.`,
    undo: 'Undo',
    completeHint: 'Finished lessons light up in the menu. Saved in this browser only.',
  },
  tr: {
    tagline: '30 günde veritabanı',
    heroEyebrow: 'Paper Lantern Studio · PostgreSQL',
    heroText:
      'Küçük bir oyun stüdyosunun veritabanını gün gün büyüt. Her gün stüdyodaki gerçek bir sorunla başlar, arkasındaki fikri açıklar ve ancak ondan sonra SQL’i gösterir; onu da burada, tarayıcında çalıştırabilirsin.',
    start: '0. Günden başla',
    github: 'GitHub',
    featTheory: 'Önce teori',
    featTheoryText: 'Veritabanları neden böyle tasarlanır? Kod yalnızca fikrin gerektirdiği kadar.',
    featBrowser: 'Tarayıcında gerçek PostgreSQL',
    featBrowserText: 'Hiçbir şey kurmana gerek yok. Her SQL bloğunun bir Çalıştır düğmesi var, kendi sorgularını da yazabilirsin.',
    featChallenge: 'İsteğe bağlı meydan okumalar',
    featChallengeText: 'Her gün, uygulamalı pratik yapmak isteyenler için bir meydan okumayla biter.',
    days: 'Günler',
    week: 'Hafta',
    weeks: { 0: 'Büyük resim', 1: 'Temeller', 2: 'Tasarım', 3: 'Soru sormak', 4: 'Gerçek dünya' } as Record<number, string>,
    day: 'Gün',
    moreSoon: 'Yeni günler yolda.',
    allDays: 'Tüm günler',
    prev: 'Önceki',
    next: 'Sonraki',
    concepts: 'Kavramlar',
    dbIntro: 'Bu sayfa tarayıcında gerçek bir PostgreSQL çalıştırır. Önceki günün bittiği yerden başlar; sayfayı yenilesen de ilerlemen korunur.',
    dbIdle: 'Başlatılmadı',
    dbReady: 'Çalışıyor',
    reset: 'Sıfırla',
    resetDone: 'Veritabanı bu günün başlangıcına döndü.',
    run: 'Çalıştır',
    running: 'Çalışıyor…',
    starting: 'PostgreSQL tarayıcında başlatılıyor…',
    rows: (n: number) => `${n} satır`,
    noRows: 'Satır yok.',
    grid: (r: number, c: number) => `${r} satır × ${c} sütun = ${r * c} değer`,
    anatomy: (r: number, col: string) => `${r}. satır = bir kayıt · “${col}” sütunu = bir nitelik · hücre = bir değer`,
    errorTitle: 'PostgreSQL diyor ki:',
    errorTip: 'Hatalar öğrenmenin parçası: mesaj genelde neyin yanlış gittiğini tam olarak söyler.',
    playground: 'Kendin dene',
    playgroundText: 'İstediğin SQL’i yaz ve bu günün veritabanında çalıştır. Ctrl + Enter ile çalışır.',
    playgroundPlaceholder: 'SELECT * FROM departments;',
    builtBy: 'Hazırlayan',
    language: 'Dil',
    notFound: 'Bu gün henüz yok.',
    home: 'Ana sayfa',
    runAll: 'Tüm adımları çalıştır',
    runAllHint: 'Günü baştan başlatır ve her adımı sırayla çalıştırır.',
    playgroundEmpty: 'Veritabanında henüz tablo yok; önce yukarıdaki adımları çalıştır ya da',
    panelTitle: 'Veritabanı',
    panelIdle: 'Çalıştır’a bastığında başlar.',
    panelEmpty: 'Henüz tablo yok.',
    close: 'Kapat',
    hoverHint: 'bir hücrenin üzerine gel',
    tapHint: 'bir hücreye dokun',
    appendix: 'Ek',
    menu: 'Günler',
    dayLabel: (n: number) => `${n}. Gün`,
    saved: 'Bu gündeki ilerlemen bu tarayıcıda saklanır.',
    backToSite: 'Portfolyoma dön',
    legendNew: 'yeni',
    legendChanged: 'değişti',
    legendRemoved: 'silindi',
    emptyTable: 'Henüz satır yok.',
    moreRows: (n: number) => `+ ${n} satır daha`,
    primaryKey: 'birincil anahtar',
    rules: 'Kurallar',
    relationships: 'İlişkiler (yabancı anahtarlar)',
    noPrimaryKey: '🔑 Henüz birincil anahtar yok — 4. Gün ekleyecek.',
    tableCount: (n: number) => `${n} tablo`,
    lightLantern: (n: number) => `Feneri yak — ${n}. Günü bitirdim`,
    lanternLit: (n: number) => `${n}. Gün tamam — feneri yandı.`,
    undo: 'Geri al',
    completeHint: 'Bitirdiğin dersler menüde yanar. Yalnızca bu tarayıcıda saklanır.',
  },
}

export type Strings = (typeof strings)['en']

const STORAGE_KEY = 'language'

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Strings } | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  // English is the default; a visitor's choice is remembered in this browser.
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored === 'tr' || stored === 'en') return stored
    } catch {}
    return 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = (next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {}
  }

  return <LangContext.Provider value={{ lang, setLang, t: strings[lang] as Strings }}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider')
  return ctx
}
