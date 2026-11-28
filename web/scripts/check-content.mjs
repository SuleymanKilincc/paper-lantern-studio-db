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

  const sqlFiles = meta.sql ?? []
  for (const f of sqlFiles) if (!existsSync(join(dir, f))) errors.push(`${where}: day.json lists ${f}, but the file does not exist`)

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
