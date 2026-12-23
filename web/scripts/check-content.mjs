// Checks the lessons (../days) and appendices (../appendix) before every dev start and build.
//
// Code that lives in a file is written twice on purpose: once as the file itself (so it can be
// run, e.g. with psql or docker compose) and once inside the lesson text (so it can be read on
// GitHub). A code block whose first line is "-- file: PATH" or "# file: PATH" must match that
// file exactly (PATH is relative to the README). This script fails the build when they drift
// apart, so the text never lies.

import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.env.CONTENT_ROOT ?? fileURLToPath(new URL('../..', import.meta.url))
const daysDir = join(root, 'days')
const appendixDir = join(root, 'appendix')
const errors = []
const norm = s => s.replace(/\r\n/g, '\n').trim()

// The widget names the website knows (the keys of the map in web/src/widgets/index.tsx).
const widgetsFile = fileURLToPath(new URL('../src/widgets/index.tsx', import.meta.url))
const knownWidgets = new Set(
  existsSync(widgetsFile) ? [...readFileSync(widgetsFile, 'utf8').matchAll(/^\s*'?([a-z][a-z-]*)'?:\s*[A-Z]\w+,?\s*$/gm)].map(m => m[1]) : [],
)
const isText = v => v && typeof v.en === 'string' && v.en && typeof v.tr === 'string' && v.tr
const rel = p => p.slice(root.length).replace(/\\/g, '/').replace(/^\//, '')
let blocksChecked = 0

const subfolders = (dir, pattern) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(d => d.isDirectory() && pattern.test(d.name))
        .map(d => d.name)
        .sort()
    : []

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    errors.push(`${rel(path)}: ${e.message}`)
    return null
  }
}

/** Checks both READMEs of a folder; returns the file names their blocks refer to. */
function checkReadmes(dir) {
  const used = { 'README.md': new Set(), 'README.tr.md': new Set() }
  for (const readme of Object.keys(used)) {
    const path = join(dir, readme)
    if (!existsSync(path)) {
      errors.push(`${rel(path)} is missing`)
      continue
    }
    const text = norm(readFileSync(path, 'utf8'))

    // <div data-widget="name"> needs a blank line after it and before </div>, or GitHub would not
    // render the Markdown inside; and the name must be one the website knows.
    const opened = (text.match(/<div data-widget=/g) ?? []).length
    const wellFormed = [...text.matchAll(/<div data-widget="([^"]+)">\n\n[\s\S]*?\n\n<\/div>/g)]
    if (opened !== wellFormed.length)
      errors.push(`${rel(path)}: a <div data-widget="…"> block is malformed (needs a blank line after the opening tag and before </div>)`)
    for (const [, name] of wellFormed)
      if (!knownWidgets.has(name)) errors.push(`${rel(path)}: unknown widget "${name}" (known: ${[...knownWidgets].join(', ')})`)

    for (const [, marker, body] of text.matchAll(/```[a-z]*\n((?:--|#) file: \S+)\n([\s\S]*?)```/g)) {
      blocksChecked++
      const name = marker.replace(/^(--|#) file: /, '')
      used[readme].add(name)
      const file = resolve(dirname(path), name)
      if (!existsSync(file)) errors.push(`${rel(path)}: block "${marker}" points to a file that does not exist`)
      else if (norm(readFileSync(file, 'utf8')) !== norm(body))
        errors.push(`${rel(path)}: the block "${marker}" differs from the file. Copy the file's content into the block.`)
    }
    for (const m of text.matchAll(/\]\(([^)#\s]+\.svg)\)/g)) {
      if (!existsSync(resolve(dir, m[1]))) errors.push(`${rel(path)}: image ${m[1]} does not exist`)
    }
  }
  return used
}

// ---- the plan for all 31 days ----
let roadmap = []
try {
  roadmap = JSON.parse(readFileSync(join(daysDir, 'roadmap.json'), 'utf8'))
} catch (e) {
  errors.push(`days/roadmap.json: ${e.message}`)
}
roadmap.forEach((r, i) => {
  if (r.day !== i) errors.push(`days/roadmap.json: entry ${i} has day ${r.day}; days must be 0, 1, 2… in order`)
  if (!Number.isInteger(r.week)) errors.push(`days/roadmap.json: day ${r.day} has no week`)
  if (!isText(r.title) || !isText(r.event)) errors.push(`days/roadmap.json: day ${r.day} needs title and event in en and tr`)
})
if (roadmap.length && roadmap.length !== 31) errors.push(`days/roadmap.json: expected 31 days (0–30), found ${roadmap.length}`)

// ---- days ----
const dayFolders = subfolders(daysDir, /^day\d{2}-/)
if (dayFolders.length === 0) errors.push(`no day folders found in ${daysDir}`)

dayFolders.forEach((folder, i) => {
  const dir = join(daysDir, folder)
  const where = `days/${folder}`
  const meta = readJson(join(dir, 'day.json'))
  if (!meta) return

  const expectedDay = Number(folder.slice(3, 5))
  if (meta.day !== expectedDay) errors.push(`${where}/day.json: "day" is ${meta.day}, folder says ${expectedDay}`)
  if (expectedDay !== i) errors.push(`${where}: days must be numbered 0, 1, 2… without gaps`)
  if (typeof meta.week !== 'number') errors.push(`${where}/day.json: missing "week"`)
  for (const key of ['title', 'summary', 'concepts'])
    for (const lang of ['en', 'tr']) if (!meta[key]?.[lang]) errors.push(`${where}/day.json: missing ${key}.${lang}`)
  if (!Array.isArray(meta.sql)) errors.push(`${where}/day.json: "sql" must be a list of files (it may be empty)`)

  // Multiple-choice questions (shown by the quiz widget; the README keeps the same questions as <details>).
  const quizWidget = ['README.md', 'README.tr.md'].map(r => existsSync(join(dir, r)) && readFileSync(join(dir, r), 'utf8').includes('data-widget="quiz"'))
  if (quizWidget[0] !== quizWidget[1]) errors.push(`${where}: only one of the two READMEs has the quiz widget`)
  if (quizWidget[0] && !meta.quiz?.length) errors.push(`${where}: the README has a quiz widget but day.json has no "quiz"`)
  if (!quizWidget[0] && meta.quiz) errors.push(`${where}: day.json has a "quiz" but the README has no quiz widget`)
  ;(meta.quiz ?? []).forEach((q, n) => {
    const at = `${where}/day.json quiz[${n}]`
    if (!isText(q.question)) errors.push(`${at}: needs question.en and question.tr`)
    if (!Array.isArray(q.options) || q.options.length < 2 || !q.options.every(isText)) errors.push(`${at}: needs at least 2 options, each with en and tr`)
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) errors.push(`${at}: "answer" must be the index of an option`)
    if (!isText(q.explanation)) errors.push(`${at}: needs explanation.en and explanation.tr`)
  })

  // "Check my work": read-only yes/no questions about the learner's database (the checks widget runs them).
  const checksWidget = ['README.md', 'README.tr.md'].map(r => existsSync(join(dir, r)) && readFileSync(join(dir, r), 'utf8').includes('data-widget="checks"'))
  if (checksWidget[0] !== checksWidget[1]) errors.push(`${where}: only one of the two READMEs has the checks widget`)
  if (checksWidget[0] && !meta.checks?.length) errors.push(`${where}: the README has a checks widget but day.json has no "checks"`)
  if (!checksWidget[0] && meta.checks) errors.push(`${where}: day.json has "checks" but the README has no checks widget`)
  ;(meta.checks ?? []).forEach((c, n) => {
    const at = `${where}/day.json checks[${n}]`
    if (!isText(c.label)) errors.push(`${at}: needs label.en and label.tr`)
    if (typeof c.sql !== 'string' || !/^\s*select\b/i.test(c.sql)) errors.push(`${at}: "sql" must be a SELECT (checks never change data)`)
  })

  // The course map (days/roadmap.json) must agree with the days that are written.
  const planned = roadmap.find(r => r.day === meta.day)
  if (!planned) errors.push(`${where}: day ${meta.day} is missing from days/roadmap.json`)
  else if (planned.title?.en !== meta.title?.en || planned.title?.tr !== meta.title?.tr || planned.week !== meta.week)
    errors.push(`${where}: title or week differs from days/roadmap.json (roadmap says "${planned.title?.en}", week ${planned.week})`)

  const sqlFiles = meta.sql ?? []
  for (const f of sqlFiles) if (!existsSync(join(dir, f))) errors.push(`${where}: day.json lists ${f}, but the file does not exist`)

  // The browser sends a whole file as one query, so statements written before BEGIN join that
  // transaction and a later ROLLBACK undoes them too. psql runs them one by one and hides this.
  for (const f of sqlFiles.filter(f => existsSync(join(dir, f)))) {
    // (a BEGIN inside a $$ function body is PL/pgSQL, not a transaction)
    const code = readFileSync(join(dir, f), 'utf8').replace(/--[^\n]*/g, '').replace(/(\$[a-z_]*\$)[\s\S]*?\1/gi, '').trim()
    if (/\bBEGIN\b/i.test(code) && !/^BEGIN\b/i.test(code)) errors.push(`${where}/${f}: BEGIN must be the first statement of the file`)
  }

  const used = checkReadmes(dir)
  for (const [readme, names] of Object.entries(used)) {
    for (const f of sqlFiles) if (!names.has(f)) errors.push(`${where}/${readme}: no "-- file: ${f}" block for a step listed in day.json`)
    for (const n of names)
      if (n.endsWith('.sql') && !n.includes('/') && !sqlFiles.includes(n))
        errors.push(`${where}/${readme}: block for ${n} is not listed in day.json`)
  }
})

// ---- appendices ----
for (const folder of subfolders(appendixDir, /^[a-z]-/)) {
  const dir = join(appendixDir, folder)
  const meta = readJson(join(dir, 'meta.json'))
  if (meta) {
    if (meta.id !== folder[0]) errors.push(`appendix/${folder}/meta.json: "id" must be "${folder[0]}"`)
    for (const key of ['title', 'summary'])
      for (const lang of ['en', 'tr']) if (!meta[key]?.[lang]) errors.push(`appendix/${folder}/meta.json: missing ${key}.${lang}`)
  }
  checkReadmes(dir)
}

if (errors.length) {
  console.error(`\n✗ Lesson check failed (${errors.length}):\n` + errors.map(e => '  - ' + e).join('\n') + '\n')
  process.exit(1)
}
console.log(`✓ Lessons OK: ${dayFolders.length} day(s), ${blocksChecked} file-backed code block(s) match their files`)
