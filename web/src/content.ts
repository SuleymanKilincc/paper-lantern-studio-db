// Loads every lesson (../days) and appendix (../appendix) at build time. They are the single
// source of truth: this file only reads them, it never holds lesson text of its own.

import roadmapData from '../../days/roadmap.json'

export type Lang = 'en' | 'tr'
type Text = Record<Lang, string>

/** A multiple-choice "why?" question; `answer` is the index of the right option. */
export interface QuizItem {
  question: Text
  options: Text[]
  answer: number
  explanation: Text
}

/** A challenge task the site can verify: `sql` is a SELECT whose first value is true when the task is done. */
export interface CheckItem {
  label: Text
  sql: string
}

export interface DayMeta {
  day: number
  week: number
  title: Text
  summary: Text
  concepts: Record<Lang, string[]>
  sql: string[]
  quiz?: QuizItem[]
  checks?: CheckItem[]
}

export interface Page {
  kind: 'day' | 'appendix'
  route: string
  /** "days/day01-your-first-table" or "appendix/a-docker" */
  dir: string
  title: Text
  summary: Text
  readme: Text
  /** file name -> URL of an image next to the README */
  images: Record<string, string>
  quiz?: QuizItem[]
  checks?: CheckItem[]
}

export interface Day extends DayMeta, Page {
  kind: 'day'
  sqlFiles: Record<string, string>
}

export interface Appendix extends Page {
  kind: 'appendix'
  id: string
}

export const REPO_URL = 'https://github.com/SuleymanKilincc/paper-lantern-studio-db'
/** The author's portfolio: where the course links back to. */
export const MAIN_SITE_URL = 'https://suleymankilinc.com'

/** The 31 planned days (0–30), written or not yet: the course map reads this. */
export interface RoadmapEntry {
  day: number
  week: number
  crisis?: boolean
  title: Text
  event: Text
}
export const roadmap = roadmapData as RoadmapEntry[]

const dayMetas = import.meta.glob('../../days/*/day.json', { eager: true, import: 'default' }) as Record<string, DayMeta>
const appendixMetas = import.meta.glob('../../appendix/*/meta.json', { eager: true, import: 'default' }) as Record<
  string,
  { id: string; title: Text; summary: Text }
>
const texts = import.meta.glob(['../../days/*/*.md', '../../days/*/*.sql', '../../appendix/*/*.md'], {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>
const imageUrls = import.meta.glob(['../../days/*/*.svg', '../../appendix/*/*.svg'], {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

// "../../days/day01-your-first-table/day.json" -> "days/day01-your-first-table"
const dirOf = (path: string) => path.split('/').slice(2, 4).join('/')
const nameOf = (path: string) => path.split('/')[4]
const unixLines = (s: string) => s.replace(/\r\n/g, '\n')

// The "> 🇹🇷 Türkçe" line at the top of each README switches language on GitHub.
// The site has its own language switch, so the line is dropped here.
const dropLanguageLink = (md: string) => md.replace(/^>.*\]\(README(\.tr)?\.md\)\s*$/m, '')

function filesIn(dir: string) {
  const get = (name: string) => unixLines(Object.entries(texts).find(([p]) => dirOf(p) === dir && nameOf(p) === name)?.[1] ?? '')
  const images = Object.fromEntries(Object.entries(imageUrls).filter(([p]) => dirOf(p) === dir).map(([p, url]) => [nameOf(p), url]))
  return { get, images, readme: { en: dropLanguageLink(get('README.md')), tr: dropLanguageLink(get('README.tr.md')) } }
}

export const days: Day[] = Object.entries(dayMetas)
  .map(([path, meta]): Day => {
    const dir = dirOf(path)
    const { get, images, readme } = filesIn(dir)
    return {
      ...meta,
      kind: 'day',
      route: `/day/${meta.day}`,
      dir,
      readme,
      images,
      sqlFiles: Object.fromEntries(meta.sql.map(name => [name, get(name)])),
    }
  })
  .sort((a, b) => a.day - b.day)

export const appendices: Appendix[] = Object.entries(appendixMetas)
  .map(([path, meta]): Appendix => {
    const dir = dirOf(path)
    const { images, readme } = filesIn(dir)
    return { kind: 'appendix', id: meta.id, route: `/appendix/${meta.id}`, dir, title: meta.title, summary: meta.summary, readme, images }
  })
  .sort((a, b) => a.id.localeCompare(b.id))

export const findDay = (n: number) => days.find(d => d.day === n)
export const findAppendix = (id: string) => appendices.find(a => a.id === id)

/** All SQL steps of the days before `n`, in order: the database a day starts from. */
export const setupBefore = (n: number) => days.filter(d => d.day < n).flatMap(d => d.sql.map(name => d.sqlFiles[name]))

/** The steps of one day, in order. */
export const stepsOf = (day: Day) => day.sql.map(name => ({ name, sql: day.sqlFiles[name] }))

/**
 * Where a relative link inside a lesson should go. Links to another lesson's README stay on the
 * site; everything else (SQL files, the roadmap, the root README) opens on GitHub.
 */
export function resolveLink(fromDir: string, href: string): { internal: boolean; url: string } {
  const [path, hash] = href.split('#')
  const repoPath = new URL(path, `https://x/${fromDir}/`).pathname.slice(1)
  const target = repoPath.replace(/\/README(\.tr)?\.md$/, '')
  const page = [...days, ...appendices].find(p => p.dir === target)
  if (page && repoPath !== target) return { internal: true, url: page.route + (hash ? `#${hash}` : '') }
  return { internal: false, url: `${REPO_URL}/blob/main/${repoPath}${hash ? `#${hash}` : ''}` }
}
