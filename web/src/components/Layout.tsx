import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MAIN_SITE_URL, REPO_URL, type Lang } from '../content'
import { useLang } from '../i18n'
import { Link, usePath } from '../router'
import { Lantern } from './Lantern'
import { NavList } from './NavList'

function LanguageSwitch() {
  const { lang, setLang, t } = useLang()
  const options: Lang[] = ['en', 'tr']
  return (
    <div role="group" aria-label={t.language} className="flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 font-mono text-xs">
      {options.map(option => (
        <button
          key={option}
          onClick={() => setLang(option)}
          aria-pressed={lang === option}
          className={`rounded-md px-2.5 py-1 uppercase transition-colors ${
            lang === option ? 'bg-stone-50 text-stone-950' : 'text-stone-400 hover:text-stone-100'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export function GitHubIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

/** The days menu for screens without the sidebar. */
function MenuButton() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const path = usePath()
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => void (document.body.style.overflow = '')
  }, [open])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:border-white/25 ${path === '/' ? '' : 'lg:hidden'}`}
      >
        <span aria-hidden>☰</span> {t.menu}
      </button>
      {open &&
        // A portal: the blurred header would otherwise trap this fixed overlay inside itself.
        createPortal(
        <div className={`fixed inset-0 z-50 ${path === '/' ? '' : 'lg:hidden'}`} role="dialog" aria-modal="true" aria-label={t.allDays}>
          <button className="absolute inset-0 bg-black/60" aria-label={t.close} onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[min(20rem,85vw)] overflow-y-auto border-r border-white/10 bg-[#14110e] p-4">
            <div className="mb-4 flex items-center justify-between">
              <Link href="/" className="inline-flex items-center gap-2 font-mono text-sm font-medium text-stone-100">
                <Lantern size={20} />
                <span>
                  paper-lantern<span className="text-lantern-400">.</span>db
                </span>
              </Link>
              <button onClick={() => setOpen(false)} className="rounded-lg px-2 py-1 text-sm text-stone-400 hover:text-stone-100">
                ✕
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <a
              href={MAIN_SITE_URL}
              className="mt-6 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-stone-200 hover:border-lantern-400/40 hover:text-lantern-200"
            >
              <span aria-hidden>←</span>
              <span>
                {t.backToSite} <span className="font-mono text-xs text-stone-500">suleymankilinc.com</span>
              </span>
            </a>
          </div>
        </div>,
          document.body,
        )}
    </>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLang()
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0c0a09]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <MenuButton />
            <Link href="/" className="inline-flex items-center gap-2 font-mono text-sm font-medium whitespace-nowrap text-stone-100">
              <Lantern size={22} />
              <span>
                paper-lantern<span className="text-lantern-400">.</span>db
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={MAIN_SITE_URL}
              title={t.backToSite}
              className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-stone-200 transition-colors hover:border-lantern-400/40 hover:text-lantern-200 md:inline-flex"
            >
              <span aria-hidden>←</span> suleymankilinc.com
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="hidden rounded-lg p-2 text-stone-400 transition-colors hover:text-stone-50 sm:inline-flex"
            >
              <GitHubIcon />
            </a>
            <LanguageSwitch />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-stone-500 sm:px-6">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href={MAIN_SITE_URL} className="text-stone-300 hover:text-lantern-200">
              ← {t.backToSite}
            </a>
            <span>
              {t.builtBy}{' '}
              <a href={MAIN_SITE_URL} className="text-stone-300 hover:text-lantern-200">
                Süleyman Kılınç
              </a>
            </span>
          </p>
          <p className="font-mono">PostgreSQL · PGlite</p>
        </div>
      </footer>
    </div>
  )
}
