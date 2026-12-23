// Generates the SVG diagrams used by the lessons, in English and Turkish, from one layout.
// Run: node scripts/make-diagrams.mjs   (from web/)
// The SVGs carry their own dark background so they read well on GitHub's light and dark themes.

import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const day01 = fileURLToPath(new URL('../../days/day01-your-first-table/', import.meta.url))
const day05 = fileURLToPath(new URL('../../days/day05-relationships/', import.meta.url))
const day08 = fileURLToPath(new URL('../../days/day08-er-model/', import.meta.url))
const day09 = fileURLToPath(new URL('../../days/day09-one-to-one-many-to-many/', import.meta.url))
const day10 = fileURLToPath(new URL('../../days/day10-er-to-tables/', import.meta.url))
const day11 = fileURLToPath(new URL('../../days/day11-functional-dependencies/', import.meta.url))
const day13 = fileURLToPath(new URL('../../days/day13-second-and-third-normal-form/', import.meta.url))
const day15 = fileURLToPath(new URL('../../days/day15-filtering-sorting-case-null/', import.meta.url))
const day16 = fileURLToPath(new URL('../../days/day16-inner-join/', import.meta.url))
const day17 = fileURLToPath(new URL('../../days/day17-outer-and-self-joins/', import.meta.url))
const day18 = fileURLToPath(new URL('../../days/day18-group-by-and-having/', import.meta.url))
const day19 = fileURLToPath(new URL('../../days/day19-subqueries-and-set-operations/', import.meta.url))
const day20 = fileURLToPath(new URL('../../days/day20-cte-and-recursive-cte/', import.meta.url))

const day21 = fileURLToPath(new URL('../../days/day21-window-functions/', import.meta.url))

const day22 = fileURLToPath(new URL('../../days/day22-transactions-and-acid/', import.meta.url))

const day23 = fileURLToPath(new URL('../../days/day23-isolation-and-mvcc/', import.meta.url))

const day24 = fileURLToPath(new URL('../../days/day24-locks-and-deadlock/', import.meta.url))

const day25 = fileURLToPath(new URL('../../days/day25-indexes/', import.meta.url))

const C = {
  bg: '#0f0f17',
  line: '#2a2a35',
  text: '#e4e4e7',
  muted: '#a1a1aa',
  dim: '#52525b',
  row: '#fcd34d', // amber: a row
  col: '#67e8f9', // cyan: a column
  cell: '#f0abfc', // pink: a value
}
const SANS = `font-family="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"`
const MONO = `font-family="ui-monospace, 'Cascadia Mono', Consolas, monospace"`
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const rows = [
  ['Programming', '1'],
  ['Game Design', '1'],
  ['Art', '2'],
  ['Audio', '2'],
]

function anatomy(t) {
  const x0 = 200, w1 = 160, w2 = 100, top = 86, h = 34
  const x1 = x0 + w1, x2 = x1 + w2
  const y = i => top + h * (i + 1) // top of data row i
  const bottom = y(rows.length)
  const artY = y(2)
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 330" width="720" height="330" role="img" aria-label="${esc(t.aria)}">
<rect width="720" height="330" rx="14" fill="${C.bg}"/>
<text x="${x0}" y="58" ${MONO} font-size="15" fill="${C.text}" font-weight="600">departments</text>
<text x="${x0 + 116}" y="58" ${SANS} font-size="13" fill="${C.muted}">${esc(t.table)}</text>
<rect x="${x1}" y="${top}" width="${w2}" height="${bottom - top}" fill="${C.col}" fill-opacity="0.13"/>
<rect x="${x0}" y="${artY}" width="${w1 + w2}" height="${h}" fill="${C.row}" fill-opacity="0.14"/>
<rect x="${x0}" y="${top}" width="${w1 + w2}" height="${bottom - top}" rx="6" fill="none" stroke="${C.line}"/>
<line x1="${x0}" y1="${top + h}" x2="${x2}" y2="${top + h}" stroke="${C.line}"/>
<line x1="${x1}" y1="${top}" x2="${x1}" y2="${bottom}" stroke="${C.line}"/>
`
  for (let i = 1; i < rows.length; i++) s += `<line x1="${x0}" y1="${y(i)}" x2="${x2}" y2="${y(i)}" stroke="${C.line}" stroke-opacity="0.6"/>\n`
  s += `<text x="${x0 + 12}" y="${top + 22}" ${MONO} font-size="13" fill="${C.muted}">department_name</text>
<text x="${x1 + 12}" y="${top + 22}" ${MONO} font-size="13" fill="${C.col}">floor</text>
`
  rows.forEach(([name, floor], i) => {
    s += `<text x="${x0 + 12}" y="${y(i) + 22}" ${MONO} font-size="13" fill="${C.text}">${name}</text>
<text x="${x1 + 12}" y="${y(i) + 22}" ${MONO} font-size="13" fill="${C.text}">${floor}</text>
`
  })
  // the value "Art"
  s += `<rect x="${x0 + 4}" y="${artY + 4}" width="${w1 - 8}" height="${h - 8}" rx="5" fill="none" stroke="${C.cell}" stroke-width="2"/>
`
  // labels: column (above), row (right), value and schema (left)
  const colX = x1 + w2 / 2
  s += `<text x="${colX}" y="26" ${SANS} font-size="13" font-weight="600" fill="${C.col}" text-anchor="middle">${esc(t.column)}</text>
<line x1="${colX}" y1="33" x2="${colX}" y2="${top - 4}" stroke="${C.col}" stroke-width="1.5"/>
<path d="M${colX - 4} ${top - 10} L${colX} ${top - 3} L${colX + 4} ${top - 10}" fill="none" stroke="${C.col}" stroke-width="1.5"/>
<line x1="${x2 + 6}" y1="${artY + h / 2}" x2="${x2 + 30}" y2="${artY + h / 2}" stroke="${C.row}" stroke-width="1.5"/>
<text x="${x2 + 38}" y="${artY + h / 2 + 5}" ${SANS} font-size="13" font-weight="600" fill="${C.row}">${esc(t.row)}</text>
<text x="${x2 + 38}" y="${artY + h / 2 + 23}" ${SANS} font-size="12" fill="${C.muted}">${esc(t.rowNote)}</text>
<line x1="${x0 - 30}" y1="${artY + h / 2}" x2="${x0 + 2}" y2="${artY + h / 2}" stroke="${C.cell}" stroke-width="1.5"/>
<text x="${x0 - 38}" y="${artY + h / 2 + 5}" ${SANS} font-size="13" font-weight="600" fill="${C.cell}" text-anchor="end">${esc(t.value)}</text>
<line x1="${x0 - 30}" y1="${top + h / 2}" x2="${x0 - 4}" y2="${top + h / 2}" stroke="${C.muted}" stroke-width="1.5"/>
<text x="${x0 - 38}" y="${top + h / 2 + 5}" ${SANS} font-size="13" fill="${C.muted}" text-anchor="end">${esc(t.header)}</text>
<text x="360" y="${bottom + 40}" ${SANS} font-size="13" fill="${C.muted}" text-anchor="middle">${esc(t.caption1)}</text>
<text x="360" y="${bottom + 60}" ${SANS} font-size="13" fill="${C.muted}" text-anchor="middle">${esc(t.caption2)}</text>
</svg>
`
  return s
}

function slicing(t) {
  const w1 = 130, w2 = 60, h = 28, top = 92
  const table = (x0, mode) => {
    const x1 = x0 + w1, x2 = x1 + w2
    const y = i => top + h * (i + 1)
    const bottom = y(rows.length)
    const keepCol = c => mode !== 'cols' || c === 0
    const keepRow = r => mode !== 'rows' || rows[r][1] === '2'
    const hi = mode === 'cols' ? C.col : C.row
    let s = ''
    if (mode === 'cols') s += `<rect x="${x0}" y="${top}" width="${w1}" height="${bottom - top}" fill="${hi}" fill-opacity="0.13"/>\n`
    if (mode === 'rows')
      rows.forEach((r, i) => {
        if (keepRow(i)) s += `<rect x="${x0}" y="${y(i)}" width="${w1 + w2}" height="${h}" fill="${hi}" fill-opacity="0.14"/>\n`
      })
    s += `<rect x="${x0}" y="${top}" width="${w1 + w2}" height="${bottom - top}" rx="5" fill="none" stroke="${C.line}"/>
<line x1="${x0}" y1="${top + h}" x2="${x2}" y2="${top + h}" stroke="${C.line}"/>
<line x1="${x1}" y1="${top}" x2="${x1}" y2="${bottom}" stroke="${C.line}"/>
<text x="${x0 + 10}" y="${top + 19}" ${MONO} font-size="12" fill="${keepCol(0) ? C.muted : C.dim}">department_name</text>
<text x="${x1 + 10}" y="${top + 19}" ${MONO} font-size="12" fill="${keepCol(1) ? C.muted : C.dim}">floor</text>
`
    rows.forEach(([name, floor], i) => {
      const on = keepRow(i)
      s += `<text x="${x0 + 10}" y="${y(i) + 19}" ${MONO} font-size="12" fill="${on && keepCol(0) ? C.text : C.dim}">${name}</text>
<text x="${x1 + 10}" y="${y(i) + 19}" ${MONO} font-size="12" fill="${on && keepCol(1) ? C.text : C.dim}">${floor}</text>
`
    })
    return s
  }
  const L = 40, R = 380
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 290" width="720" height="290" role="img" aria-label="${esc(t.aria)}">
<rect width="720" height="290" rx="14" fill="${C.bg}"/>
<text x="${L}" y="36" ${SANS} font-size="15" font-weight="600" fill="${C.col}">${esc(t.colsTitle)}</text>
<text x="${L}" y="56" ${SANS} font-size="12" fill="${C.muted}">${esc(t.colsNote)}</text>
<text x="${L}" y="78" ${MONO} font-size="12" fill="${C.text}">SELECT department_name FROM departments;</text>
${table(L, 'cols')}<text x="${R}" y="36" ${SANS} font-size="15" font-weight="600" fill="${C.row}">${esc(t.rowsTitle)}</text>
<text x="${R}" y="56" ${SANS} font-size="12" fill="${C.muted}">${esc(t.rowsNote)}</text>
<text x="${R}" y="78" ${MONO} font-size="12" fill="${C.text}">SELECT * FROM departments WHERE floor = 2;</text>
${table(R, 'rows')}<text x="360" y="272" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(t.caption)}</text>
</svg>
`
}


// Day 5: each employee row points, by number, at one department row (one-to-many).
function relationship(t) {
  const h = 34, top = 70
  const box = (x, w1, w2, head, rows, pkCol) => {
    const bottom = top + h * (rows.length + 1)
    let s = `<rect x="${x}" y="${top}" width="${w1 + w2}" height="${bottom - top}" rx="6" fill="none" stroke="${C.line}"/>
<rect x="${pkCol === 0 ? x : x + w1}" y="${top}" width="${pkCol === 0 ? w1 : w2}" height="${bottom - top}" fill="${C.col}" fill-opacity="0.12"/>
<line x1="${x}" y1="${top + h}" x2="${x + w1 + w2}" y2="${top + h}" stroke="${C.line}"/>
<line x1="${x + w1}" y1="${top}" x2="${x + w1}" y2="${bottom}" stroke="${C.line}"/>
<text x="${x + 10}" y="${top + 22}" ${MONO} font-size="12" fill="${pkCol === 0 ? C.col : C.muted}">${head[0]}</text>
<text x="${x + w1 + 10}" y="${top + 22}" ${MONO} font-size="12" fill="${pkCol === 1 ? C.col : C.muted}">${head[1]}</text>
`
    rows.forEach((r, i) => {
      const y = top + h * (i + 1)
      s += `<text x="${x + 10}" y="${y + 22}" ${MONO} font-size="13" fill="${C.text}">${r[0]}</text>
<text x="${x + w1 + 10}" y="${y + 22}" ${MONO} font-size="13" fill="${C.text}">${r[1]}</text>
`
    })
    return s
  }
  const departments = [['Programming', '2'], ['Art', '7']]
  const employees = [['2', 'Emre Aksoy'], ['2', 'Kenji Watanabe'], ['7', 'Hana Kim']]
  const mid = i => top + h * (i + 1) + h / 2
  const L = 30, R = 420
  const leftEdge = L + 280
  const arrows = employees
    .map(([dep], i) => {
      const target = departments.findIndex(d => d[1] === dep)
      const color = dep === '2' ? C.row : C.cell
      return `<path d="M${R} ${mid(i)} C ${R - 50} ${mid(i)}, ${leftEdge + 50} ${mid(target)}, ${leftEdge + 6} ${mid(target)}" fill="none" stroke="${color}" stroke-width="1.8"/>
<path d="M${leftEdge + 14} ${mid(target) - 5} L${leftEdge + 4} ${mid(target)} L${leftEdge + 14} ${mid(target) + 5}" fill="none" stroke="${color}" stroke-width="1.8"/>`
    })
    .join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 280" width="720" height="280" role="img" aria-label="${esc(t.aria)}">
<rect width="720" height="280" rx="14" fill="${C.bg}"/>
<text x="${L}" y="34" ${MONO} font-size="15" font-weight="600" fill="${C.text}">departments</text>
<text x="${L}" y="54" ${SANS} font-size="12" fill="${C.muted}">${esc(t.one)}</text>
<text x="${R}" y="34" ${MONO} font-size="15" font-weight="600" fill="${C.text}">employees</text>
<text x="${R}" y="54" ${SANS} font-size="12" fill="${C.muted}">${esc(t.many)}</text>
${box(L, 170, 110, ['department_name', 'department_id'], departments, 1)}
${box(R, 120, 150, ['department_id', 'full_name'], employees, 0)}
${arrows}
<text x="360" y="252" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(t.caption)}</text>
</svg>
`
}

// Day 8: the studio as an ER drawing in Chen notation (rectangle, oval, diamond).
function chen(t) {
  const Y = 175
  const entity = (x, name) => `<rect x="${x - 60}" y="${Y - 21}" width="120" height="42" rx="4" fill="${C.col}" fill-opacity="0.12" stroke="${C.col}"/>
<text x="${x}" y="${Y + 5}" ${SANS} font-size="15" font-weight="600" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
  const attribute = (ex, x, y, name, key) => `<line x1="${x}" y1="${y < Y ? y + 17 : y - 17}" x2="${ex}" y2="${y < Y ? Y - 21 : Y + 21}" stroke="${C.line}"/>
<ellipse cx="${x}" cy="${y}" rx="60" ry="17" fill="${C.bg}" stroke="${key ? C.row : C.dim}"/>
<text x="${x}" y="${y + 4}" ${MONO} font-size="11.5" fill="${key ? C.row : C.text}" text-anchor="middle"${key ? ' text-decoration="underline"' : ''}>${name}</text>
`
  const diamond = (x, name) => `<path d="M${x - 44} ${Y} L${x} ${Y - 28} L${x + 44} ${Y} L${x} ${Y + 28} Z" fill="${C.cell}" fill-opacity="0.12" stroke="${C.cell}"/>
<text x="${x}" y="${Y + 4}" ${SANS} font-size="12" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
  const line = (x1, x2) => `<line x1="${x1}" y1="${Y}" x2="${x2}" y2="${Y}" stroke="${C.muted}" stroke-width="1.5"/>
`
  const mark = (x, v) => `<text x="${x}" y="${Y - 8}" ${MONO} font-size="14" font-weight="600" fill="${C.cell}" text-anchor="middle">${v}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 340" width="840" height="340" role="img" aria-label="${esc(t.aria)}">
<rect width="840" height="340" rx="14" fill="${C.bg}"/>
<text x="420" y="34" ${SANS} font-size="13" fill="${C.muted}" text-anchor="middle">${esc(t.legend)}</text>
`
  s += attribute(130, 66, 94, 'department_id', true) + attribute(130, 194, 94, 'department_name')
  s += attribute(130, 66, 256, 'floor') + attribute(130, 194, 256, 'budget')
  s += attribute(420, 356, 94, 'employee_id', true) + attribute(420, 484, 94, 'full_name')
  s += attribute(420, 356, 256, 'hired_on') + attribute(420, 484, 256, 'work_email')
  s += attribute(710, 710, 94, 'job_id', true) + attribute(710, 710, 256, 'job_title')
  s += line(190, 231) + line(319, 360) + line(480, 521) + line(609, 650)
  s += entity(130, t.department) + entity(420, t.employee) + entity(710, t.job)
  s += diamond(275, t.worksIn) + diamond(565, t.has)
  s += mark(208, '1') + mark(342, 'N') + mark(498, 'N') + mark(632, '1')
  s += `<text x="420" y="314" ${SANS} font-size="13" fill="${C.muted}" text-anchor="middle">${esc(t.caption)}</text>
</svg>
`
  return s
}

// The ends of a crow's foot line. x is the box edge, dir points away from the box.
function crowEnd(x, y, dir, min, max) {
  const line = d => `<path d="${d}" fill="none" stroke="${C.cell}" stroke-width="1.8"/>`
  let s = max === 'many' ? line(`M${x + dir * 16} ${y} L${x} ${y - 9} M${x + dir * 16} ${y} L${x} ${y + 9}`) : line(`M${x + dir * 10} ${y - 9} L${x + dir * 10} ${y + 9}`)
  s += min === 'one' ? line(`M${x + dir * 22} ${y - 9} L${x + dir * 22} ${y + 9}`) : `<circle cx="${x + dir * 23}" cy="${y}" r="5.5" fill="${C.bg}" stroke="${C.cell}" stroke-width="1.8"/>`
  return s + '\n'
}

// Day 8: the same model in crow's foot notation.
function crowsfoot(t) {
  const top = 40, Y = 133
  const box = (x, name, attrs) => {
    let s = `<rect x="${x}" y="${top}" width="190" height="${44 + attrs.length * 26}" rx="6" fill="none" stroke="${C.col}"/>
<rect x="${x}" y="${top}" width="190" height="34" rx="6" fill="${C.col}" fill-opacity="0.14"/>
<text x="${x + 95}" y="${top + 22}" ${SANS} font-size="14" font-weight="600" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
    attrs.forEach((a, i) => {
      s += `<text x="${x + 38}" y="${top + 57 + i * 26}" ${MONO} font-size="12" fill="${i === 0 ? C.row : C.text}"${i === 0 ? ' text-decoration="underline"' : ''}>${a}</text>
`
    })
    return s
  }
  const link = (x1, x2, name) => `<line x1="${x1}" y1="${Y}" x2="${x2}" y2="${Y}" stroke="${C.muted}" stroke-width="1.5"/>
<text x="${(x1 + x2) / 2}" y="${Y - 16}" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(name)}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 290" width="840" height="290" role="img" aria-label="${esc(t.aria)}">
<rect width="840" height="290" rx="14" fill="${C.bg}"/>
${box(20, t.department, ['department_id', 'department_name', 'floor', 'budget'])}${box(325, t.employee, ['employee_id', 'full_name', 'hired_on', 'work_email'])}${box(630, t.job, ['job_id', 'job_title'])}`
  s += link(210, 325, t.worksIn) + link(515, 630, t.has)
  s += crowEnd(210, Y, 1, 'one', 'one') + crowEnd(325, Y, -1, 'zero', 'many')
  s += crowEnd(515, Y, 1, 'zero', 'many') + crowEnd(630, Y, -1, 'one', 'one')
  const legend = [['one', 'one'], ['zero', 'one'], ['one', 'many'], ['zero', 'many']]
  legend.forEach(([min, max], i) => {
    const x = 40 + i * 205
    s += `<line x1="${x}" y1="246" x2="${x + 44}" y2="246" stroke="${C.muted}" stroke-width="1.5"/>
<line x1="${x}" y1="232" x2="${x}" y2="260" stroke="${C.col}" stroke-width="1.5"/>
${crowEnd(x, 246, 1, min, max)}<text x="${x + 54}" y="251" ${SANS} font-size="13" fill="${C.text}">${esc(t.ends[i])}</text>
`
  })
  return s + '</svg>\n'
}

// Day 9: a many-to-many relationship on paper, and the same thing as three tables.
function junction(t) {
  const h = 32, top = 232
  const colors = [C.row, C.cell, C.col]
  const table = (x, name, cols, rows) => {
    const width = cols.reduce((a, c) => a + c.w, 0)
    const bottom = top + h * (rows.length + 1)
    let s = `<text x="${x}" y="${top - 10}" ${MONO} font-size="13" font-weight="600" fill="${C.text}">${name}</text>
<rect x="${x}" y="${top}" width="${width}" height="${bottom - top}" rx="6" fill="none" stroke="${C.line}"/>
<line x1="${x}" y1="${top + h}" x2="${x + width}" y2="${top + h}" stroke="${C.line}"/>
`
    let cx = x
    cols.forEach((c, i) => {
      if (i) s += `<line x1="${cx}" y1="${top}" x2="${cx}" y2="${bottom}" stroke="${C.line}"/>\n`
      s += `<text x="${cx + 9}" y="${top + 21}" ${MONO} font-size="12" fill="${c.id ? C.col : C.muted}">${c.head}</text>\n`
      rows.forEach((r, j) => {
        s += `<text x="${cx + 9}" y="${top + h * (j + 1) + 21}" ${MONO} font-size="12" fill="${C.text}">${r[i]}</text>\n`
      })
      cx += c.w
    })
    return s
  }
  const mid = i => top + h * (i + 1) + h / 2
  // from a row of the middle table (x1) to a row of an outer table (x2)
  const arrow = (x1, i, x2, j, color) => {
    const dir = x2 < x1 ? -1 : 1
    return `<path d="M${x1} ${mid(i)} C ${x1 + dir * 28} ${mid(i)}, ${x2 - dir * 28} ${mid(j)}, ${x2 - dir * 6} ${mid(j)}" fill="none" stroke="${color}" stroke-width="1.8"/>
<path d="M${x2 - dir * 12} ${mid(j) - 5} L${x2 - dir * 2} ${mid(j)} L${x2 - dir * 12} ${mid(j) + 5}" fill="none" stroke="${color}" stroke-width="1.8"/>
`
  }
  const Y = 78
  const entity = (x, name) => `<rect x="${x - 65}" y="${Y - 21}" width="130" height="42" rx="4" fill="${C.col}" fill-opacity="0.12" stroke="${C.col}"/>
<text x="${x}" y="${Y + 5}" ${SANS} font-size="15" font-weight="600" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 420" width="720" height="420" role="img" aria-label="${esc(t.aria)}">
<rect width="720" height="420" rx="14" fill="${C.bg}"/>
<text x="20" y="30" ${SANS} font-size="13" fill="${C.muted}">${esc(t.paper)}</text>
<line x1="185" y1="${Y}" x2="535" y2="${Y}" stroke="${C.muted}" stroke-width="1.5"/>
<line x1="360" y1="${Y + 28}" x2="360" y2="${Y + 51}" stroke="${C.line}"/>
${entity(120, t.employee)}${entity(600, t.game)}<path d="M${360 - 56} ${Y} L360 ${Y - 28} L${360 + 56} ${Y} L360 ${Y + 28} Z" fill="${C.bg}" stroke="${C.cell}"/>
<text x="360" y="${Y + 4}" ${SANS} font-size="12" fill="${C.text}" text-anchor="middle">${esc(t.worksOn)}</text>
<ellipse cx="360" cy="${Y + 68}" rx="68" ry="17" fill="${C.bg}" stroke="${C.dim}"/>
<text x="360" y="${Y + 72}" ${MONO} font-size="11.5" fill="${C.text}" text-anchor="middle">hours_per_week</text>
<text x="212" y="${Y - 8}" ${MONO} font-size="14" font-weight="600" fill="${C.cell}" text-anchor="middle">M</text>
<text x="508" y="${Y - 8}" ${MONO} font-size="14" font-weight="600" fill="${C.cell}" text-anchor="middle">N</text>
<line x1="20" y1="180" x2="700" y2="180" stroke="${C.line}" stroke-dasharray="4 4"/>
<text x="20" y="202" ${SANS} font-size="13" fill="${C.muted}">${esc(t.tables)}</text>
`
  s += table(20, 'employees', [{ head: 'employee_id', w: 95, id: true }, { head: 'full_name', w: 95 }], [['3', 'Hana'], ['4', 'Kenji']])
  s += table(260, 'assignments', [{ head: 'employee_id', w: 95, id: true }, { head: 'hours', w: 50 }, { head: 'game_id', w: 65, id: true }], [['3', '10', '1'], ['3', '20', '2'], ['4', '35', '2']])
  s += table(515, 'games', [{ head: 'game_id', w: 65, id: true }, { head: 'title', w: 125 }], [['1', 'Moonlit Harbor'], ['2', 'Paper Kites']])
  const links = [[0, 0], [0, 1], [1, 1]] // [employee row, game row] of each assignment row
  links.forEach(([e, g], i) => {
    s += arrow(260, i, 210, e, colors[i]) + arrow(470, i, 515, g, colors[i])
  })
  return s + `<text x="360" y="396" ${SANS} font-size="12.5" fill="${C.muted}" text-anchor="middle">${esc(t.caption)}</text>
</svg>
`
}

// Day 10: Priya's bug tracker in crow's foot notation (two lines between the same two boxes).
function bugsEr(t) {
  const top = 40
  const box = (x, name, attrs) => {
    let s = `<rect x="${x}" y="${top}" width="190" height="${44 + attrs.length * 26}" rx="6" fill="none" stroke="${C.col}"/>
<rect x="${x}" y="${top}" width="190" height="34" rx="6" fill="${C.col}" fill-opacity="0.14"/>
<text x="${x + 95}" y="${top + 22}" ${SANS} font-size="14" font-weight="600" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
    attrs.forEach((a, i) => {
      s += `<text x="${x + 22}" y="${top + 57 + i * 26}" ${MONO} font-size="12" fill="${i === 0 ? C.row : C.text}"${i === 0 ? ' text-decoration="underline"' : ''}>${a}</text>
`
    })
    return s
  }
  const link = (x1, x2, y, name) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.muted}" stroke-width="1.5"/>
<text x="${(x1 + x2) / 2}" y="${y - 12}" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(name)}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 320" width="840" height="320" role="img" aria-label="${esc(t.aria)}">
<rect width="840" height="320" rx="14" fill="${C.bg}"/>
${box(20, t.employee, ['employee_id', 'full_name', '…'])}${box(325, t.bug, ['bug_id', 'title', 'severity', 'status', 'reported_on'])}${box(630, t.game, ['game_id', 'title', 'planned_release'])}`
  s += link(210, 325, 100, t.reportedBy) + link(210, 325, 152, t.assignedTo) + link(515, 630, 100, t.foundIn)
  s += crowEnd(210, 100, 1, 'zero', 'many') + crowEnd(325, 100, -1, 'one', 'one')
  s += crowEnd(210, 152, 1, 'zero', 'many') + crowEnd(325, 152, -1, 'zero', 'one')
  s += crowEnd(515, 100, 1, 'zero', 'many') + crowEnd(630, 100, -1, 'one', 'one')
  s += `<text x="20" y="262" ${SANS} font-size="13" fill="${C.text}">${esc(t.note1)}</text>
<text x="20" y="286" ${SANS} font-size="13" fill="${C.text}">${esc(t.note2)}</text>
</svg>
`
  return s
}

// Day 10: the recipe, one picture: each drawing pattern next to the table shape it becomes.
function recipe(t) {
  const rows = [
    { a: t.department, b: t.employee, ends: [['one', 'one'], ['zero', 'many']], kind: '1:N', name: 'employees', cols: ['…', 'department_id'], fk: 1, text: t.r1 },
    { a: t.employee, b: t.space, ends: [['zero', 'one'], ['zero', 'one']], kind: '1:1', name: 'parking_spaces', cols: ['space_code', 'employee_id'], fk: 1, text: t.r2 },
    { a: t.employee, b: t.game, ends: [['zero', 'many'], ['zero', 'many']], kind: 'M:N', name: 'assignments', cols: ['game_id', 'employee_id'], fk: 2, text: t.r3 },
  ]
  const small = (x, y, name) => `<rect x="${x}" y="${y}" width="120" height="44" rx="4" fill="${C.col}" fill-opacity="0.12" stroke="${C.col}"/>
<text x="${x + 60}" y="${y + 27}" ${SANS} font-size="14" font-weight="600" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 350" width="840" height="350" role="img" aria-label="${esc(t.aria)}">
<rect width="840" height="350" rx="14" fill="${C.bg}"/>
`
  rows.forEach((r, i) => {
    const y = 22 + i * 108
    const my = y + 22
    s += small(20, y, r.a) + small(250, y, r.b)
    s += `<line x1="140" y1="${my}" x2="250" y2="${my}" stroke="${C.muted}" stroke-width="1.5"/>
<text x="195" y="${my - 12}" ${MONO} font-size="13" font-weight="600" fill="${C.cell}" text-anchor="middle">${r.kind}</text>
`
    s += crowEnd(140, my, 1, r.ends[0][0], r.ends[0][1]) + crowEnd(250, my, -1, r.ends[1][0], r.ends[1][1])
    s += `<path d="M395 ${my} L428 ${my} M420 ${my - 6} L428 ${my} L420 ${my + 6}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
<text x="450" y="${y + 4}" ${MONO} font-size="12" font-weight="600" fill="${C.text}">${r.name}</text>
<rect x="450" y="${y + 10}" width="240" height="30" rx="4" fill="none" stroke="${C.line}"/>
<line x1="570" y1="${y + 10}" x2="570" y2="${y + 40}" stroke="${C.line}"/>
`
    r.cols.forEach((c, j) => {
      const hot = j >= r.cols.length - r.fk
      s += `<text x="${460 + j * 120}" y="${y + 30}" ${MONO} font-size="12" fill="${hot ? C.col : C.muted}">${c}</text>
`
    })
    s += `<text x="450" y="${y + 62}" ${SANS} font-size="12.5" fill="${C.muted}">${esc(r.text)}</text>
`
  })
  return s + '</svg>\n'
}

// Day 11: the timesheet's columns and the arrows between them (functional dependencies).
function fdArrows(t) {
  const box = (x, y, name, hot) => `<rect x="${x}" y="${y}" width="140" height="40" rx="4" fill="${hot ? C.row : C.col}" fill-opacity="0.12" stroke="${hot ? C.row : C.col}"/>
<text x="${x + 70}" y="${y + 25}" ${MONO} font-size="13" font-weight="600" fill="${C.text}" text-anchor="middle">${name}</text>
`
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const hx = (d) => [x2 - 9 * Math.cos(a + d), y2 - 9 * Math.sin(a + d)].map(n => n.toFixed(1)).join(' ')
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.muted}" stroke-width="1.6"/>
<path d="M${hx(0.45)} L${x2} ${y2} L${hx(-0.45)}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
`
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300" role="img" aria-label="${esc(t.aria)}">
<rect width="640" height="300" rx="14" fill="${C.bg}"/>
<rect x="10" y="16" width="328" height="82" rx="8" fill="none" stroke="${C.row}" stroke-dasharray="5 4"/>
<text x="22" y="32" ${SANS} font-size="11" fill="${C.row}">${esc(t.key)}</text>
`
  s += box(24, 44, 'employee_id', true) + box(184, 44, 'game_title', true) + box(424, 44, 'hours_per_week', false)
  s += box(24, 172, 'employee_name', false) + box(224, 172, 'department_name', false) + box(424, 172, 'floor', false)
  s += arrow(338, 64, 420, 64)
  s += arrow(94, 98, 94, 168)
  s += arrow(130, 98, 262, 168)
  s += arrow(364, 192, 420, 192)
  s += `<text x="24" y="250" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="24" y="272" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 13: one table split in two (2NF), then in three (3NF).
function normalForms(t) {
  // cols: [name, 'key' | 'fk' | 'keyfk' | ''] ; returns the svg and the bottom edge
  const tbl = (x, y, name, cols) => {
    const h = 30 + cols.length * 22
    let g = `<rect x="${x}" y="${y}" width="200" height="${h}" rx="4" fill="${C.col}" fill-opacity="0.10" stroke="${C.col}"/>
<text x="${x + 10}" y="${y + 20}" ${MONO} font-size="13" font-weight="700" fill="${C.text}">${name}</text>
<line x1="${x}" y1="${y + 28}" x2="${x + 200}" y2="${y + 28}" stroke="${C.line}"/>
`
    cols.forEach(([n, kind], i) => {
      const key = kind.includes('key')
      const fk = kind.includes('fk')
      const color = key ? C.row : fk ? C.col : C.muted
      g += `<text x="${x + 10}" y="${y + 46 + i * 22}" ${MONO} font-size="12.5" fill="${color}"${key ? ' text-decoration="underline"' : ''}>${n}${fk ? ' →' : ''}</text>
`
    })
    return g
  }
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.muted}" stroke-width="1.6"/>
<path d="M${x2 - 9} ${y2 - 6} L${x2} ${y2} L${x2 - 9} ${y2 + 6}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
`
  const head = (x, text) => `<text x="${x + 100}" y="24" ${SANS} font-size="13" font-weight="600" fill="${C.muted}" text-anchor="middle">${esc(text)}</text>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 392" width="780" height="392" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="392" rx="14" fill="${C.bg}"/>
`
  s += head(20, t.h1) + head(290, t.h2) + head(560, t.h3)
  s += tbl(20, 40, 'playtests', [['email', 'key'], ['game_title', 'key'], ['tester_name', ''], ['country', ''], ['currency', '']])
  s += arrow(228, 120, 284, 120)
  s += tbl(290, 40, 'playtests', [['email', 'keyfk'], ['game_title', 'key']])
  s += tbl(290, 134, 'testers', [['email', 'key'], ['tester_name', ''], ['country', ''], ['currency', '']])
  s += arrow(498, 150, 554, 150)
  s += tbl(560, 40, 'playtests', [['email', 'keyfk'], ['game_title', 'key']])
  s += tbl(560, 134, 'testers', [['email', 'key'], ['tester_name', ''], ['country', 'fk']])
  s += tbl(560, 250, 'countries', [['country', 'key'], ['currency', '']])
  s += `<text x="20" y="352" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="372" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 15: the order in which PostgreSQL thinks about a query (not the order we write it).
function queryOrder(t) {
  const steps = [
    ['FROM', t.s1, t.n1, C.col],
    ['WHERE', t.s2, t.n2, C.row],
    ['SELECT', t.s3, t.n3, C.cell],
    ['ORDER BY', t.s4, t.n4, C.col],
    ['LIMIT', t.s5, t.n5, C.row],
  ]
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 250" width="780" height="250" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="250" rx="14" fill="${C.bg}"/>
<text x="20" y="28" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.head)}</text>
`
  steps.forEach(([kw, line1, line2, color], i) => {
    const x = 20 + i * 148
    s += `<rect x="${x}" y="46" width="128" height="44" rx="6" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="${x + 64}" y="73" ${MONO} font-size="14" font-weight="700" fill="${C.text}" text-anchor="middle">${i + 1}. ${kw}</text>
<text x="${x + 64}" y="116" ${SANS} font-size="12.5" fill="${C.text}" text-anchor="middle">${esc(line1)}</text>
<text x="${x + 64}" y="135" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(line2)}</text>
`
    if (i < steps.length - 1) {
      const ax = x + 130
      s += `<path d="M${ax} 68 L${ax + 14} 68 M${ax + 8} 62 L${ax + 14} 68 L${ax + 8} 74" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
`
    }
  })
  s += `<path d="M${20 + 148 * 2 + 64} 150 L${20 + 148 * 2 + 64} 166 L${20 + 64} 166 L${20 + 64} 150" fill="none" stroke="${C.dim}" stroke-dasharray="4 3"/>
<text x="20" y="196" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="216" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 16: an INNER JOIN follows the matching numbers; a row with no partner is left out.
function joinPairs(t) {
  const box = (x, y, w, label, color, dim) => `<rect x="${x}" y="${y}" width="${w}" height="32" rx="4" fill="${color}" fill-opacity="${dim ? 0.04 : 0.12}" stroke="${color}" stroke-opacity="${dim ? 0.4 : 1}"${dim ? ' stroke-dasharray="4 3"' : ''}/>
<text x="${x + 10}" y="${y + 21}" ${MONO} font-size="12.5" fill="${dim ? C.dim : C.text}">${esc(label)}</text>
`
  const link = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}" fill="none" stroke="${C.muted}" stroke-width="1.5"/>
`
  const ry = i => 56 + i * 44
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 290" width="780" height="290" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="290" rx="14" fill="${C.bg}"/>
<text x="20" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.h1)}</text>
<text x="300" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.h2)}</text>
<text x="610" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.h3)}</text>
`
  const people = [['1  Emre', false], ['2  Marek', false], ['6  Lucas', true]]
  people.forEach(([n, dim], i) => { s += box(20, ry(i), 170, n, C.col, dim) })
  const rows = ['(1, 1, 20)', '(2, 1, 15)', '(2, 2, 20)']
  rows.forEach((n, i) => { s += box(300, ry(i), 170, n, C.row, false) })
  s += box(610, ry(0) + 22, 150, '1  Moonlit Harbor', C.cell, false)
  s += box(610, ry(2) - 22, 150, '2  Paper Kites', C.cell, false)
  s += link(190, ry(0) + 16, 300, ry(0) + 16)
  s += link(190, ry(1) + 16, 300, ry(1) + 16)
  s += link(190, ry(1) + 16, 300, ry(2) + 16)
  s += link(470, ry(0) + 16, 610, ry(0) + 38)
  s += link(470, ry(1) + 16, 610, ry(0) + 38)
  s += link(470, ry(2) + 16, 610, ry(2) - 6)
  s += `<text x="200" y="${ry(2) + 21}" ${SANS} font-size="12" fill="${C.dim}">${esc(t.lonely)}</text>
<text x="20" y="242" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="262" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 17: which rows each kind of join keeps.
function joinKinds(t) {
  const kinds = ['INNER', 'LEFT', 'RIGHT', 'FULL']
  const rows = [[t.r1, [1, 1, 1, 1], C.col], [t.r2, [0, 1, 0, 1], C.row], [t.r3, [0, 0, 1, 1], C.cell]]
  const cx = i => 370 + i * 100
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 250" width="780" height="250" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="250" rx="14" fill="${C.bg}"/>
`
  kinds.forEach((k, i) => { s += `<text x="${cx(i)}" y="36" ${MONO} font-size="14" font-weight="700" fill="${C.text}" text-anchor="middle">${k}</text>
` })
  rows.forEach(([label, keep, color], r) => {
    const y = 54 + r * 46
    s += `<rect x="20" y="${y}" width="290" height="36" rx="5" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="32" y="${y + 23}" ${SANS} font-size="12.5" fill="${C.text}">${esc(label)}</text>
`
    keep.forEach((on, i) => {
      s += on
        ? `<circle cx="${cx(i)}" cy="${y + 18}" r="11" fill="${color}" fill-opacity="0.85"/>
`
        : `<line x1="${cx(i) - 7}" y1="${y + 18}" x2="${cx(i) + 7}" y2="${y + 18}" stroke="${C.dim}" stroke-width="2"/>
`
    })
  })
  s += `<text x="20" y="218" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="236" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 18: rows collapse into groups, and each group becomes one result row.
function groupBy(t) {
  const rows = [
    ['Emre', 'Programming', 'NULL', C.col],
    ['Mateus', 'Programming', '3000', C.col],
    ['Priya', 'QA', '3900', C.row],
    ['Tomas', 'QA', '2200', C.row],
    ['Hana', 'Art', 'NULL', C.cell],
    ['Sofia', 'Art', '3300', C.cell],
  ]
  const groups = [
    ['Programming', '2 rows', C.col, 0],
    ['QA', '2 rows', C.row, 2],
    ['Art', '2 rows', C.cell, 4],
  ]
  const result = [
    ['Programming', '2', '1', '3000'],
    ['QA', '2', '2', '6100'],
    ['Art', '2', '1', '3300'],
  ]
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 330" width="780" height="330" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="330" rx="14" fill="${C.bg}"/>
<text x="20" y="28" ${SANS} font-size="12.5" font-weight="600" fill="${C.muted}">${esc(t.hRows)}</text>
<text x="310" y="28" ${SANS} font-size="12.5" font-weight="600" fill="${C.muted}" text-anchor="middle">${esc(t.hGroups)}</text>
<text x="500" y="28" ${SANS} font-size="12.5" font-weight="600" fill="${C.muted}">${esc(t.hResult)}</text>
`
  rows.forEach(([name, dept, salary, color], i) => {
    const y = 42 + i * 30
    s += `<rect x="20" y="${y}" width="240" height="25" rx="4" fill="${color}" fill-opacity="0.1" stroke="${color}" stroke-opacity="0.8"/>
<text x="30" y="${y + 17}" ${MONO} font-size="11.5" fill="${C.text}">${esc(name.padEnd(7))} ${esc(dept.padEnd(12))} ${esc(salary)}</text>
`
  })
  const rowCenter = i => 42 + i * 30 + 12.5
  const groupCenter = g => 48 + g * 68 + 26
  groups.forEach(([name, count, color, firstRow], g) => {
    const y = 48 + g * 68
    const cy = groupCenter(g)
    s += `<path d="M260 ${rowCenter(firstRow)} C285 ${rowCenter(firstRow)} 285 ${cy} 310 ${cy}" fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.8"/>
<path d="M260 ${rowCenter(firstRow + 1)} C285 ${rowCenter(firstRow + 1)} 285 ${cy} 310 ${cy}" fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.8"/>
<rect x="310" y="${y}" width="140" height="52" rx="7" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="380" y="${y + 22}" ${MONO} font-size="12" font-weight="700" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
<text x="380" y="${y + 39}" ${SANS} font-size="11" fill="${C.muted}" text-anchor="middle">${esc(count)}</text>
<path d="M450 ${cy} L490 ${cy}" fill="none" stroke="${color}" stroke-width="1.5"/>
<path d="M483 ${cy - 5} L490 ${cy} L483 ${cy + 5}" fill="none" stroke="${color}" stroke-width="1.5"/>
`
  })
  // result table
  s += `<rect x="500" y="42" width="260" height="190" rx="6" fill="none" stroke="${C.line}"/>
<rect x="500" y="42" width="260" height="28" fill="${C.muted}" fill-opacity="0.08"/>
<text x="508" y="60" ${MONO} font-size="10.5" fill="${C.muted}">department</text>
<text x="602" y="60" ${MONO} font-size="10.5" fill="${C.muted}">people</text>
<text x="642" y="60" ${MONO} font-size="10.5" fill="${C.muted}">known</text>
<text x="690" y="60" ${MONO} font-size="10.5" fill="${C.muted}">payroll</text>
`
  result.forEach(([dept, people, known, payroll], i) => {
    const y = 70 + i * 32
    if (i > 0) s += `<line x1="500" y1="${y}" x2="760" y2="${y}" stroke="${C.line}" stroke-opacity="0.6"/>\n`
    s += `<text x="508" y="${y + 21}" ${MONO} font-size="11.5" fill="${C.text}">${esc(dept)}</text>
<text x="606" y="${y + 21}" ${MONO} font-size="11.5" fill="${C.text}">${people}</text>
<text x="646" y="${y + 21}" ${MONO} font-size="11.5" fill="${C.text}">${known}</text>
<text x="694" y="${y + 21}" ${MONO} font-size="11.5" fill="${C.text}">${payroll}</text>
`
  })
  // where -> group -> having -> select
  const flow = [
    [t.where, C.row],
    [t.group, C.col],
    [t.having, C.row],
    [t.select, C.cell],
  ]
  flow.forEach(([label, color], i) => {
    const x = 20 + i * 190
    s += `<rect x="${x}" y="250" width="172" height="34" rx="6" fill="${color}" fill-opacity="0.1" stroke="${color}"/>
<text x="${x + 86}" y="271" ${SANS} font-size="11.5" fill="${C.text}" text-anchor="middle">${esc(label)}</text>
`
    if (i < flow.length - 1) s += `<path d="M${x + 175} 267 L${x + 188} 267" fill="none" stroke="${C.muted}" stroke-width="1.5"/>\n`
  })
  s += `<text x="20" y="304" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption1)}</text>
<text x="20" y="321" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption2)}</text>
</svg>
`
  return s
}

// Day 19: a query inside a query on the left, the four set operations on the right.
function subqueriesSetOps(t) {
  const ops = [
    ['UNION', t.uD, t.uN, C.col],
    ['UNION ALL', t.uaD, t.uaN, C.row],
    ['INTERSECT', t.iD, t.iN, C.cell],
    ['EXCEPT', t.eD, t.eN, C.col],
  ]
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="780" height="320" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="320" rx="14" fill="${C.bg}"/>
<text x="20" y="28" ${SANS} font-size="12.5" font-weight="600" fill="${C.muted}">${esc(t.hSub)}</text>
<text x="410" y="28" ${SANS} font-size="12.5" font-weight="600" fill="${C.muted}">${esc(t.hSet)}</text>
<rect x="20" y="42" width="350" height="222" rx="8" fill="none" stroke="${C.line}"/>
<text x="34" y="64" ${MONO} font-size="11.5" fill="${C.row}">SELECT full_name, salary</text>
<text x="34" y="84" ${MONO} font-size="11.5" fill="${C.text}">FROM employees</text>
<text x="34" y="104" ${MONO} font-size="11.5" fill="${C.text}">WHERE salary &gt; (</text>
<rect x="70" y="122" width="270" height="66" rx="7" fill="${C.col}" fill-opacity="0.12" stroke="${C.col}"/>
<text x="86" y="147" ${MONO} font-size="11.5" fill="${C.text}">${esc(t.inner1)}</text>
<text x="86" y="166" ${MONO} font-size="11.5" fill="${C.text}">${esc(t.inner2)}</text>
<text x="86" y="213" ${MONO} font-size="11.5" fill="${C.text}">)</text>
<path d="M205 188 L205 230 L34 230" fill="none" stroke="${C.muted}" stroke-dasharray="4 3"/>
<path d="M42 225 L34 230 L42 235" fill="none" stroke="${C.muted}"/>
<text x="205" y="250" ${SANS} font-size="11.5" fill="${C.muted}" text-anchor="middle">${esc(t.scalar)}</text>
`
  ops.forEach(([name, desc, count, color], i) => {
    const y = 42 + i * 56
    s += `<rect x="410" y="${y}" width="350" height="46" rx="7" fill="${color}" fill-opacity="0.09" stroke="${color}"/>
<text x="422" y="${y + 18}" ${MONO} font-size="12" font-weight="700" fill="${C.text}">${esc(name)}</text>
<text x="528" y="${y + 18}" ${SANS} font-size="11" fill="${C.muted}">${esc(desc)}</text>
<text x="748" y="${y + 38}" ${SANS} font-size="11" font-weight="600" fill="${color}" text-anchor="end">${esc(count)}</text>
`
  })
  s += `<text x="20" y="296" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption1)}</text>
<text x="20" y="312" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption2)}</text>
</svg>
`
  return s
}

// Day 20: the manager tree from Emre down, with the anchor and recursive levels labelled.
function orgTree(t) {
  const box = (x, y, w, label, color, fill = 0.12) => `<rect x="${x}" y="${y}" width="${w}" height="30" rx="5" fill="${color}" fill-opacity="${fill}" stroke="${color}"/>
<text x="${x + w / 2}" y="${y + 19}" ${MONO} font-size="11" fill="${C.text}" text-anchor="middle">${esc(label)}</text>
`
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.muted}" stroke-width="1.3"/>\n`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 330" width="780" height="330" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="330" rx="14" fill="${C.bg}"/>
<text x="20" y="30" ${SANS} font-size="12" fill="${C.muted}">${esc(t.level0)} · 1</text>
<text x="20" y="128" ${SANS} font-size="12" fill="${C.muted}">${esc(t.level1)} · 8</text>
<text x="20" y="218" ${SANS} font-size="12" fill="${C.muted}">${esc(t.level2)} · 6</text>
`
  // connectors
  s += line(390, 60, 390, 92)
  s += line(90, 92, 550, 92)
  ;[90, 220, 350, 550].forEach(cx => { s += line(cx, 92, cx, 122) })
  s += line(90, 170, 90, 218)
  s += line(220, 170, 220, 189) + line(190, 189, 280, 189) + line(190, 189, 190, 218) + line(280, 189, 280, 218)
  s += line(350, 170, 350, 189) + line(390, 189, 570, 189) + line(390, 189, 390, 218) + line(480, 189, 480, 218) + line(570, 189, 570, 218)
  // nodes
  s += box(330, 30, 120, 'Emre', C.cell, 0.18)
  s += box(40, 122, 100, 'Marek', C.col)
  s += box(170, 122, 100, 'Hana', C.col)
  s += box(300, 122, 100, 'Priya', C.col)
  s += `<rect x="460" y="122" width="180" height="48" rx="6" fill="${C.muted}" fill-opacity="0.08" stroke="${C.muted}" stroke-dasharray="4 3"/>
<text x="550" y="142" ${SANS} font-size="11.5" fill="${C.text}" text-anchor="middle">${esc(t.more)}</text>
<text x="550" y="159" ${SANS} font-size="10.5" fill="${C.muted}" text-anchor="middle">${esc(t.moreNames)}</text>
`
  s += box(35, 218, 95, 'Lucas', C.row)
  s += box(150, 218, 80, 'Sofia', C.row)
  s += box(240, 218, 80, 'Deniz', C.row)
  s += box(350, 218, 80, 'Tomas', C.row)
  s += box(440, 218, 80, 'Chloe', C.row)
  s += box(530, 218, 80, 'Yuki', C.row)
  s += `<text x="20" y="286" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption1)}</text>
<text x="20" y="304" ${SANS} font-size="11.5" fill="${C.muted}">${esc(t.caption2)}</text>
</svg>
`
  return s
}

// Day 21: GROUP BY folds rows together; OVER keeps every row and adds the group's answer beside it.
function windowVsGroup(t) {
  const rows = [['Art', 'Elena', 3300], ['Art', 'Sofia', 3300], ['Art', 'Deniz', 2900], ['Audio', 'Kofi', 3100], ['Audio', 'Lucas', 3100]]
  const color = d => (d === 'Art' ? C.row : C.col)
  const row = (x, y, w, parts, c) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="3" fill="${c}" fill-opacity="0.12" stroke="${c}"/>
` + parts.map(([dx, v]) => `<text x="${x + dx}" y="${y + 17}" ${MONO} font-size="12" fill="${C.text}">${v}</text>
`).join('')
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 320" width="780" height="320" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="320" rx="14" fill="${C.bg}"/>
<text x="20" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.h1)}</text>
<text x="270" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">GROUP BY</text>
<text x="490" y="30" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">OVER (PARTITION BY …)</text>
`
  rows.forEach(([d, n, v], i) => { s += row(20, 44 + i * 30, 200, [[8, d], [66, n], [150, v]], color(d)) })
  s += row(270, 74, 170, [[8, 'Art'], [70, '3 · max 3300']], C.row)
  s += row(270, 164, 170, [[8, 'Audio'], [70, '2 · max 3100']], C.col)
  rows.forEach(([d, n, v], i) => { s += row(490, 44 + i * 30, 270, [[8, n], [70, v], [130, d === 'Art' ? '3 · max 3300' : '2 · max 3100']], color(d)) })
  s += `<text x="20" y="230" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="252" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 22: a transaction has one of two ends.
function txFlow(t) {
  const box = (x, y, w, label, color) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="5" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="${x + w / 2}" y="${y + 23}" ${MONO} font-size="12.5" fill="${C.text}" text-anchor="middle">${label}</text>
`
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const h = d => [x2 - 8 * Math.cos(a + d), y2 - 8 * Math.sin(a + d)].map(n => n.toFixed(1)).join(' ')
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${h(0.45)} L${x2} ${y2} L${h(-0.45)}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
`
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 250" width="780" height="250" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="250" rx="14" fill="${C.bg}"/>
`
  s += box(20, 80, 90, 'BEGIN', C.col) + box(145, 80, 170, 'Programming − 10000', C.row) + box(350, 80, 160, 'Marketing + 10000', C.row)
  s += box(590, 30, 110, 'COMMIT', C.col) + box(590, 130, 110, 'ROLLBACK', C.cell)
  s += arrow(110, 98, 143, 98) + arrow(315, 98, 348, 98) + arrow(510, 92, 586, 52) + arrow(510, 104, 586, 144)
  s += `<text x="712" y="53" ${SANS} font-size="12" fill="${C.muted}">${esc(t.both)}</text>
<text x="712" y="153" ${SANS} font-size="12" fill="${C.muted}">${esc(t.none)}</text>
<text x="20" y="200" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="222" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 23: an UPDATE adds a new version of the row; each reader sees the version its snapshot allows.
function mvcc(t) {
  const version = (y, xmin, budget, color, label) => `<rect x="250" y="${y}" width="280" height="40" rx="5" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="264" y="${y + 25}" ${MONO} font-size="12.5" fill="${C.text}">xmin ${xmin} · Finance · ${budget}</text>
<text x="544" y="${y + 25}" ${SANS} font-size="12" fill="${C.muted}">${esc(label)}</text>
`
  const who = (y, name, color) => `<rect x="20" y="${y}" width="150" height="40" rx="20" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="95" y="${y + 25}" ${SANS} font-size="12.5" fill="${C.text}" text-anchor="middle">${esc(name)}</text>
<path d="M170 ${y + 20} L246 ${y + 20} M238 ${y + 15} L246 ${y + 20} L238 ${y + 25}" fill="none" stroke="${color}" stroke-width="1.6"/>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 230" width="780" height="230" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="230" rx="14" fill="${C.bg}"/>
<text x="250" y="34" ${SANS} font-size="13" font-weight="600" fill="${C.muted}">${esc(t.h1)}</text>
`
  s += version(52, 700, '60000', C.row, t.old) + version(112, 712, '70000', C.col, t.newer)
  s += who(52, t.omar, C.row) + who(112, t.ingrid, C.col)
  s += `<text x="20" y="190" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="212" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 24: a deadlock is a circle of waiting.
function deadlock(t) {
  const box = (x, y, label, color, round) => `<rect x="${x}" y="${y}" width="170" height="42" rx="${round}" fill="${color}" fill-opacity="0.12" stroke="${color}"/>
<text x="${x + 85}" y="${y + 26}" ${SANS} font-size="13" fill="${C.text}" text-anchor="middle">${esc(label)}</text>
`
  const arrow = (x1, y1, x2, y2, label, lx, ly, dashed) => {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const h = d => [x2 - 9 * Math.cos(a + d), y2 - 9 * Math.sin(a + d)].map(n => n.toFixed(1)).join(' ')
    return `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${C.muted}" stroke-width="1.6"${dashed ? ' stroke-dasharray="6 5"' : ''}/>
<path d="M${h(0.45)} L${x2} ${y2} L${h(-0.45)}" fill="none" stroke="${C.muted}" stroke-width="1.6"/>
<text x="${lx}" y="${ly}" ${SANS} font-size="12" fill="${C.muted}" text-anchor="middle">${esc(label)}</text>
`
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 300" width="780" height="300" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="300" rx="14" fill="${C.bg}"/>
`
  s += box(90, 30, 'Ingrid', C.col, 21) + box(520, 30, t.qa, C.row, 5) + box(90, 180, t.prog, C.row, 5) + box(520, 180, 'Omar', C.col, 21)
  s += arrow(262, 51, 516, 51, t.holds, 390, 43, false)
  s += arrow(518, 201, 264, 201, t.holds, 390, 193, false)
  s += arrow(175, 74, 175, 176, t.waits, 130, 130, true)
  s += arrow(605, 178, 605, 76, t.waits, 650, 130, true)
  s += `<text x="20" y="266" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="286" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

// Day 25: a B-tree narrows the search at every level instead of reading every row.
function btree(t) {
  const node = (x, y, w, label, hit) => `<rect x="${x}" y="${y}" width="${w}" height="32" rx="5" fill="${hit ? C.col : C.cell}" fill-opacity="0.14" stroke="${hit ? C.col : C.cell}"/>
<text x="${x + w / 2}" y="${y + 21}" ${MONO} font-size="12" fill="${C.text}" text-anchor="middle">${label}</text>
`
  const line = (x1, y1, x2, y2, hit) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${hit ? C.col : C.muted}" stroke-width="${hit ? 2.4 : 1}" fill="none"/>
`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 260" width="780" height="260" role="img" aria-label="${esc(t.aria)}">
<rect width="780" height="260" rx="14" fill="${C.bg}"/>
`
  s += line(390, 52, 150, 90, true) + line(390, 52, 390, 90, false) + line(390, 52, 630, 90, false)
  s += line(150, 122, 80, 160, false) + line(150, 122, 220, 160, true) + line(390, 122, 390, 160, false) + line(630, 122, 630, 160, false)
  s += node(320, 20, 140, '7000 · 14000', true)
  s += node(80, 90, 140, '2300 · 4600', true) + node(320, 90, 140, '9300 · 11600', false) + node(560, 90, 140, '16300 · 18600', false)
  s += node(20, 160, 120, '1 … 2299', false) + node(160, 160, 120, '2300 … 4599', true) + node(330, 160, 120, '7000 …', false) + node(570, 160, 120, '14000 …', false)
  s += `<text x="20" y="220" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l1)}</text>
<text x="20" y="242" ${SANS} font-size="12.5" fill="${C.muted}">${esc(t.l2)}</text>
`
  return s + '</svg>\n'
}

const text = {
  en: {
    btree: {
      aria: 'A tree of sorted values; finding player 4242 follows one branch at each level',
      l1: 'Looking for player 4242: at each level, one branch. Three or four pages instead of the whole table.',
      l2: 'The leaves are sorted and linked, so a range (all players 4000–5000) is read in one walk.',
    },
    deadlock: {
      aria: 'Ingrid holds the QA row and waits for Programming; Omar holds Programming and waits for QA',
      qa: 'QA row', prog: 'Programming row', holds: 'holds the lock', waits: 'waits for',
      l1: 'Each waits for a lock the other holds, so neither can ever finish.',
      l2: 'PostgreSQL finds the circle and cancels one transaction. The other goes on.',
    },
    mvcc: {
      aria: 'One row with two versions; Omar reads the old committed version while Ingrid already sees the new one',
      h1: 'one row, two versions', old: 'committed', newer: 'not committed yet',
      omar: 'Omar reads', ingrid: 'Ingrid reads',
      l1: 'Nobody waits: the writer makes a new version, the reader keeps reading the old one.',
      l2: 'After COMMIT, new snapshots see the new version. VACUUM later removes versions nobody needs.',
    },
    txFlow: {
      aria: 'BEGIN, two updates, then either COMMIT keeps both or ROLLBACK keeps neither',
      both: 'both', none: 'neither',
      l1: 'Between BEGIN and COMMIT the changes are pending. COMMIT keeps all of them at once.',
      l2: 'ROLLBACK, an error or a crash before COMMIT keeps none of them. There is no half transfer.',
    },
    windowVsGroup: {
      aria: 'Five employee rows; GROUP BY returns two rows, OVER returns all five with the group answer beside each',
      h1: 'five rows',
      l1: 'GROUP BY: one row per department. The people are gone.',
      l2: 'OVER: every person stays, and the answer for their department is written beside them.',
    },
    anatomy: {
      aria: 'The departments table with a row, a column and a value labelled',
      table: 'table = relation',
      column: 'column = attribute',
      row: 'row = record',
      rowNote: 'everything about one department',
      value: 'value = cell',
      header: 'column names (schema)',
      caption1: 'Schema = the shape: the table name, its columns and their types.',
      caption2: 'Data = the rows we put into that shape.',
    },
    slicing: {
      aria: 'Choosing columns cuts the table vertically, choosing rows cuts it horizontally',
      colsTitle: 'Choosing columns',
      colsNote: 'a vertical cut: every row, fewer columns',
      rowsTitle: 'Choosing rows',
      rowsNote: 'a horizontal cut: every column, fewer rows',
      caption: 'Both answers are tables again — so they can be cut further.',
    },
    relationship: {
      aria: 'Three employee rows each point by number at one department row',
      one: '1 department …',
      many: '… many employees (N)',
      caption: 'The arrow is just a number: employees.department_id must exist in departments.department_id.',
    },
    chen: {
      aria: 'ER drawing: Employee works in Department (N to 1) and has a Job (N to 1)',
      legend: 'rectangle = entity · oval = attribute (underlined = key) · diamond = relationship',
      department: 'Department',
      employee: 'Employee',
      job: 'Job',
      worksIn: 'works in',
      has: 'has',
      caption: 'Read it aloud: many employees work in one department; many employees have one job.',
    },
    crowsfoot: {
      aria: 'The same model in crow’s foot notation',
      department: 'Department',
      employee: 'Employee',
      job: 'Job',
      worksIn: 'works in',
      has: 'has',
      ends: ['exactly one', 'zero or one', 'one or many', 'zero or many'],
    },
    junction: {
      aria: 'Employee works on Game, many to many, stored as the assignments table between employees and games',
      paper: 'On paper',
      tables: 'As tables',
      employee: 'Employee',
      game: 'Game',
      worksOn: 'works on',
      caption: 'Every arrow is a foreign key. One many-to-many is two one-to-many relationships meeting in the middle.',
    },
    bugsEr: {
      aria: 'Bug tracker: a bug is reported by one employee, assigned to at most one employee and found in one game',
      employee: 'Employee',
      bug: 'Bug',
      game: 'Game',
      reportedBy: 'reported by',
      assignedTo: 'assigned to',
      foundIn: 'found in',
      note1: 'reported by: exactly one employee, so reported_by is NOT NULL.',
      note2: 'assigned to: zero or one employee, so assigned_to may be empty.',
    },
    recipe: {
      aria: 'Three drawing patterns and the table shape each becomes',
      department: 'Department',
      employee: 'Employee',
      space: 'Parking space',
      game: 'Game',
      r1: 'a foreign key on the “many” side',
      r2: 'a foreign key that is also UNIQUE',
      r3: 'a table in the middle; both keys together are its primary key',
    },
    fdArrows: {
      aria: 'The timesheet columns with arrows for the dependencies between them',
      key: 'key: together they determine the rest',
      l1: 'Every arrow is a dependency: the column at the tail determines the one at the head.',
      l2: 'employee_id reaches floor in two steps, through department_name.',
    },
    normalForms: {
      aria: 'The playtests table split into playtests and testers (second normal form), then testers and countries (third normal form)',
      h1: 'Day 12',
      h2: 'Second normal form',
      h3: 'Third normal form',
      l1: '2NF: name, country and currency depend on email alone, half of the key, so they move to their own table.',
      l2: '3NF: currency depends on country, not on the key, so it moves out too. Underlined = key, → = points at another table.',
    },
    queryOrder: {
      aria: 'The order PostgreSQL works through a query: FROM, WHERE, SELECT, ORDER BY, LIMIT',
      head: 'What PostgreSQL does first is not what we write first',
      s1: 'which table?', n1: 'all its rows',
      s2: 'which rows stay?', n2: 'only where true',
      s3: 'which columns?', n3: 'aliases are born here',
      s4: 'in what order?', n4: 'aliases work here',
      s5: 'how many?', n5: 'the first n of the sorted rows',
      l1: 'WHERE runs before SELECT, so it cannot see an alias that SELECT has not made yet.',
      l2: 'ORDER BY runs after SELECT, so it can. LIMIT without ORDER BY takes "some" rows, not the first ones.',
    },
    joinPairs: {
      aria: 'Three employees, three assignment rows and two games joined by matching numbers; the employee without an assignment has no line',
      h1: 'employees', h2: 'assignments (employee, game, hours)', h3: 'games',
      lonely: '← no partner',
      l1: 'INNER JOIN follows the lines: one result row for every complete path from employees to games.',
      l2: 'A row with no line (Lucas) is not in the result. Marek has two lines, so he appears twice.',
    },
    joinKinds: {
      aria: 'Which rows INNER, LEFT, RIGHT and FULL joins keep: matched pairs, left rows without a partner, right rows without a partner',
      r1: 'a pair that matches', r2: 'a LEFT row with no partner', r3: 'a RIGHT row with no partner',
      l1: 'A filled dot: the row is in the result. A kept row without a partner gets NULL in the other table\'s columns.',
      l2: '"Left" is the table written before JOIN, "right" the one written after it.',
    },
    groupBy: {
      aria: 'Six employee rows grouped by department into three groups, with one result row per group and the order WHERE, GROUP BY, HAVING, SELECT',
      hRows: 'employees (rows)', hGroups: 'groups', hResult: 'one row per group',
      where: 'WHERE filters rows', group: 'GROUP BY makes groups', having: 'HAVING filters groups', select: 'SELECT one row per group',
      caption1: 'Rows with the same department collapse into one group; aggregate functions calculate one value per group.',
      caption2: 'WHERE runs before grouping; HAVING runs after it. SUM and AVG skip NULL salaries instead of counting them as zero.',
    },
    subqueriesSetOps: {
      aria: 'An inner query returning one value for the outer query, and UNION, UNION ALL, INTERSECT and EXCEPT with their result counts',
      hSub: 'A query inside a query', hSet: 'Set operations on two results',
      inner1: 'SELECT avg(salary)', inner2: 'FROM employees', scalar: 'returns one value',
      uD: 'in first OR second, duplicates removed', uN: '7 people',
      uaD: 'same, but both copies kept', uaN: '9 rows',
      iD: 'rows in BOTH results', iN: '2 people',
      eD: 'in first, NOT in second', eN: '8 people',
      caption1: 'A scalar subquery returns one value; IN and EXISTS use a subquery as a list or a yes/no test.',
      caption2: 'Set operations need the same number of columns on both sides, with matching types.',
    },
    orgTree: {
      aria: 'The manager tree from Emre at level 0 through eight direct reports at level 1 to six people at level 2',
      level0: 'level 0', level1: 'level 1', level2: 'level 2',
      more: '5 more direct reports', moreNames: 'Ingrid, Amara, Kenji, Mateus, Mina',
      caption1: 'Anchor: Emre has no manager (level 0). Recursive step: everyone whose manager is already in the result.',
      caption2: '1 person at level 0, 8 at level 1, 6 at level 2 — 15 people in total.',
    },
  },
  tr: {
    btree: {
      aria: 'Sıralı değerlerden bir ağaç; 4242 numaralı oyuncuyu ararken her katta tek dal izlenir',
      l1: '4242 numaralı oyuncu aranıyor: her katta tek dal. Bütün tablo yerine üç dört sayfa.',
      l2: 'Yapraklar sıralı ve birbirine bağlı; bir aralık (4000–5000 arası oyuncular) tek yürüyüşle okunur.',
    },
    deadlock: {
      aria: 'Ingrid QA satırını tutup Programming’i bekliyor; Omar Programming’i tutup QA’yi bekliyor',
      qa: 'QA satırı', prog: 'Programming satırı', holds: 'kilidi tutuyor', waits: 'bekliyor',
      l1: 'İkisi de diğerinin tuttuğu kilidi bekliyor; ikisi de asla bitemez.',
      l2: 'PostgreSQL döngüyü bulur ve bir transaction’ı iptal eder. Diğeri devam eder.',
    },
    mvcc: {
      aria: 'Tek satırın iki sürümü; Ingrid yeni sürümü görürken Omar eski onaylanmış sürümü okur',
      h1: 'bir satır, iki sürüm', old: 'onaylanmış', newer: 'henüz onaylanmadı',
      omar: 'Omar okuyor', ingrid: 'Ingrid okuyor',
      l1: 'Kimse beklemez: yazan yeni bir sürüm üretir, okuyan eskisini okumaya devam eder.',
      l2: 'COMMIT\'ten sonra yeni anlık görüntüler yeni sürümü görür. Kimsenin işine yaramayanları VACUUM siler.',
    },
    txFlow: {
      aria: 'BEGIN, iki güncelleme, sonra ya COMMIT ikisini de tutar ya da ROLLBACK hiçbirini tutmaz',
      both: 'ikisi', none: 'hiçbiri',
      l1: 'BEGIN ile COMMIT arasında değişiklikler beklemededir. COMMIT hepsini tek seferde kalıcı yapar.',
      l2: 'COMMIT\'ten önce ROLLBACK, hata ya da çökme hiçbirini tutmaz. Yarım aktarım yoktur.',
    },
    windowVsGroup: {
      aria: 'Beş çalışan satırı; GROUP BY iki satır döndürür, OVER beşini de grubun cevabıyla birlikte döndürür',
      h1: 'beş satır',
      l1: 'GROUP BY: departman başına bir satır. İnsanlar kayboldu.',
      l2: 'OVER: herkes kalır ve departmanının cevabı yanına yazılır.',
    },
    anatomy: {
      aria: 'Satırı, sütunu ve bir değeri etiketlenmiş departments tablosu',
      table: 'tablo = ilişki',
      column: 'sütun = nitelik',
      row: 'satır = kayıt',
      rowNote: 'bir departman hakkındaki her şey',
      value: 'değer = hücre',
      header: 'sütun adları (şema)',
      caption1: 'Şema = şekil: tablonun adı, sütunları ve tipleri.',
      caption2: 'Veri = o şekle koyduğumuz satırlar.',
    },
    slicing: {
      aria: 'Sütun seçmek tabloyu dikey, satır seçmek yatay keser',
      colsTitle: 'Sütun seçmek',
      colsNote: 'dikey kesim: bütün satırlar, daha az sütun',
      rowsTitle: 'Satır seçmek',
      rowsNote: 'yatay kesim: bütün sütunlar, daha az satır',
      caption: 'İki cevap da yine bir tablodur; bu yüzden daha da kesilebilir.',
    },
    relationship: {
      aria: 'Üç çalışan satırı, numarayla birer departman satırını gösteriyor',
      one: '1 departman …',
      many: '… çok sayıda çalışan (N)',
      caption: 'Ok yalnızca bir sayıdır: employees.department_id, departments.department_id içinde olmak zorunda.',
    },
    chen: {
      aria: 'ER çizimi: Çalışan bir Departmanda çalışır (N’e 1) ve bir Unvanı vardır (N’e 1)',
      legend: 'dikdörtgen = varlık · oval = nitelik (altı çizili = anahtar) · eşkenar dörtgen = ilişki',
      department: 'Departman',
      employee: 'Çalışan',
      job: 'Unvan',
      worksIn: 'çalışır',
      has: 'sahiptir',
      caption: 'Sesli oku: birçok çalışan bir departmanda çalışır; birçok çalışan bir unvana sahiptir.',
    },
    crowsfoot: {
      aria: 'Aynı modelin karga ayağı gösterimi',
      department: 'Departman',
      employee: 'Çalışan',
      job: 'Unvan',
      worksIn: 'çalışır',
      has: 'sahiptir',
      ends: ['tam olarak bir', 'sıfır ya da bir', 'bir ya da çok', 'sıfır ya da çok'],
    },
    junction: {
      aria: 'Çalışan Oyunda çalışır, çoka çok; employees ile games arasındaki assignments tablosu olarak saklanır',
      paper: 'Kâğıtta',
      tables: 'Tablolarda',
      employee: 'Çalışan',
      game: 'Oyun',
      worksOn: 'çalışır',
      caption: 'Her ok bir yabancı anahtar. Bir çoka çok ilişki, ortada buluşan iki bire çok ilişkidir.',
    },
    bugsEr: {
      aria: 'Hata takibi: bir hatayı bir çalışan bildirir, en fazla bir çalışana atanır ve bir oyunda bulunur',
      employee: 'Çalışan',
      bug: 'Hata',
      game: 'Oyun',
      reportedBy: 'bildiren',
      assignedTo: 'atanan',
      foundIn: 'bulunduğu',
      note1: 'bildiren: tam olarak bir çalışan, bu yüzden reported_by NOT NULL.',
      note2: 'atanan: sıfır ya da bir çalışan, bu yüzden assigned_to boş kalabilir.',
    },
    recipe: {
      aria: 'Üç çizim kalıbı ve her birinin dönüştüğü tablo şekli',
      department: 'Departman',
      employee: 'Çalışan',
      space: 'Park yeri',
      game: 'Oyun',
      r1: '“çok” tarafında bir yabancı anahtar',
      r2: 'aynı zamanda UNIQUE olan bir yabancı anahtar',
      r3: 'ortada bir tablo; iki anahtar birlikte birincil anahtar',
    },
    fdArrows: {
      aria: 'Tablodaki sütunlar ve aralarındaki bağımlılıkları gösteren oklar',
      key: 'anahtar: birlikte gerisini belirler',
      l1: 'Her ok bir bağımlılık: okun çıktığı sütun, okun vardığı sütunu belirler.',
      l2: 'employee_id, floor sütununa iki adımda ulaşır: department_name üzerinden.',
    },
    normalForms: {
      aria: 'playtests tablosunun playtests ve testers olarak (ikinci normal form), sonra testers ve countries olarak (üçüncü normal form) bölünmesi',
      h1: '12. Gün',
      h2: 'İkinci normal form',
      h3: 'Üçüncü normal form',
      l1: '2NF: ad, ülke ve para birimi yalnızca email\'e bağlı, yani anahtarın yarısına; bu yüzden kendi tablosuna taşınır.',
      l2: '3NF: para birimi anahtara değil ülkeye bağlı; o da dışarı taşınır. Altı çizili = anahtar, → = başka bir tabloyu gösterir.',
    },
    queryOrder: {
      aria: 'PostgreSQL\'in bir sorguyu işleme sırası: FROM, WHERE, SELECT, ORDER BY, LIMIT',
      head: 'PostgreSQL\'in ilk yaptığı, bizim ilk yazdığımız değil',
      s1: 'hangi tablo?', n1: 'bütün satırları',
      s2: 'hangi satırlar kalır?', n2: 'yalnızca doğru olanlar',
      s3: 'hangi sütunlar?', n3: 'takma adlar burada doğar',
      s4: 'hangi sırayla?', n4: 'takma adlar burada çalışır',
      s5: 'kaç tane?', n5: 'sıralı satırların ilk n\'i',
      l1: 'WHERE, SELECT\'ten önce çalışır; SELECT\'in henüz üretmediği bir takma adı göremez.',
      l2: 'ORDER BY, SELECT\'ten sonra çalışır; görebilir. ORDER BY olmadan LIMIT "bazı" satırları alır, ilk satırları değil.',
    },
    joinPairs: {
      aria: 'Eşleşen numaralarla birbirine bağlanan üç çalışan, üç atama satırı ve iki oyun; ataması olmayan çalışanın çizgisi yok',
      h1: 'employees', h2: 'assignments (çalışan, oyun, saat)', h3: 'games',
      lonely: '← eşi yok',
      l1: 'INNER JOIN çizgileri izler: employees\'ten games\'e giden her tam yol için bir sonuç satırı.',
      l2: 'Çizgisi olmayan satır (Lucas) sonuçta yok. Marek\'in iki çizgisi var, bu yüzden iki kez görünür.',
    },
    joinKinds: {
      aria: 'INNER, LEFT, RIGHT ve FULL birleştirmelerin hangi satırları tuttuğu: eşleşen çiftler, eşi olmayan sol satırlar, eşi olmayan sağ satırlar',
      r1: 'eşleşen bir çift', r2: 'eşi olmayan SOL satır', r3: 'eşi olmayan SAĞ satır',
      l1: 'Dolu nokta: satır sonuçta. Eşi olmadan tutulan satır, diğer tablonun sütunlarında NULL alır.',
      l2: '"Sol", JOIN\'den önce yazılan tablodur; "sağ" sonra yazılan.',
    },
    groupBy: {
      aria: 'Departmana göre üç gruba ayrılan altı çalışan satırı, her grup için tek sonuç satırı ve WHERE, GROUP BY, HAVING, SELECT sırası',
      hRows: 'employees (satırlar)', hGroups: 'gruplar', hResult: 'her grup için bir satır',
      where: 'WHERE satırları süzer', group: 'GROUP BY grupları kurar', having: 'HAVING grupları süzer', select: 'SELECT her grup için tek satır',
      caption1: 'Aynı departmandaki satırlar tek grupta toplanır; toplama fonksiyonları her grup için tek değer hesaplar.',
      caption2: 'WHERE gruplamadan önce, HAVING sonra çalışır. SUM ve AVG NULL maaşları atlar; onları sıfır saymaz.',
    },
    subqueriesSetOps: {
      aria: 'Dış sorguya tek değer döndüren bir iç sorgu ve UNION, UNION ALL, INTERSECT, EXCEPT işlemleri ile sonuç sayıları',
      hSub: 'Sorgunun içinde sorgu', hSet: 'İki sonuç üzerinde küme işlemleri',
      inner1: 'SELECT avg(salary)', inner2: 'FROM employees', scalar: 'tek değer döndürür',
      uD: 'birinci VEYA ikincide, kopyalar silinir', uN: '7 kişi',
      uaD: 'aynısı, ama iki kopya da kalır', uaN: '9 satır',
      iD: 'İKİ sonuçta da olan satırlar', iN: '2 kişi',
      eD: 'birincide olup ikincide OLMAYANLAR', eN: '8 kişi',
      caption1: 'Skaler alt sorgu tek değer döndürür; IN ve EXISTS alt sorguyu liste ya da evet/hayır sınaması olarak kullanır.',
      caption2: 'Küme işlemleri iki tarafta da aynı sayıda ve uyumlu tipte sütun ister.',
    },
    orgTree: {
      aria: 'Emre\'den seviye 0 olarak başlayıp seviye 1\'de sekiz doğrudan çalışana ve seviye 2\'de altı kişiye inen yönetici ağacı',
      level0: 'seviye 0', level1: 'seviye 1', level2: 'seviye 2',
      more: '5 doğrudan çalışan daha', moreNames: 'Ingrid, Amara, Kenji, Mateus, Mina',
      caption1: 'Başlangıç: Emre\'nin yöneticisi yok (seviye 0). Özyinelemeli adım: yöneticisi sonuçta zaten bulunan herkes.',
      caption2: 'Seviye 0\'da 1, seviye 1\'de 8, seviye 2\'de 6 kişi — toplam 15 kişi.',
    },
  },
}

for (const [lang, t] of Object.entries(text)) {
  const suffix = lang === 'en' ? '' : `.${lang}`
  writeFileSync(`${day01}anatomy${suffix}.svg`, anatomy(t.anatomy))
  writeFileSync(`${day01}slicing${suffix}.svg`, slicing(t.slicing))
  writeFileSync(`${day05}relationship${suffix}.svg`, relationship(t.relationship))
  writeFileSync(`${day08}er-chen${suffix}.svg`, chen(t.chen))
  writeFileSync(`${day08}er-crowsfoot${suffix}.svg`, crowsfoot(t.crowsfoot))
  writeFileSync(`${day09}junction${suffix}.svg`, junction(t.junction))
  writeFileSync(`${day10}bugs-er${suffix}.svg`, bugsEr(t.bugsEr))
  writeFileSync(`${day10}recipe${suffix}.svg`, recipe(t.recipe))
  writeFileSync(`${day11}fd-arrows${suffix}.svg`, fdArrows(t.fdArrows))
  writeFileSync(`${day13}normal-forms${suffix}.svg`, normalForms(t.normalForms))
  mkdirSync(day15, { recursive: true })
  writeFileSync(`${day15}query-order${suffix}.svg`, queryOrder(t.queryOrder))
  writeFileSync(`${day16}join-pairs${suffix}.svg`, joinPairs(t.joinPairs))
  writeFileSync(`${day17}join-kinds${suffix}.svg`, joinKinds(t.joinKinds))
  mkdirSync(day18, { recursive: true })
  mkdirSync(day19, { recursive: true })
  mkdirSync(day20, { recursive: true })
  writeFileSync(`${day18}group-by${suffix}.svg`, groupBy(t.groupBy))
  writeFileSync(`${day19}subqueries-set-ops${suffix}.svg`, subqueriesSetOps(t.subqueriesSetOps))
  writeFileSync(`${day20}org-tree${suffix}.svg`, orgTree(t.orgTree))
  mkdirSync(day21, { recursive: true })
  writeFileSync(`${day21}window-vs-group${suffix}.svg`, windowVsGroup(t.windowVsGroup))
  mkdirSync(day22, { recursive: true })
  writeFileSync(`${day22}transaction${suffix}.svg`, txFlow(t.txFlow))
  mkdirSync(day23, { recursive: true })
  writeFileSync(`${day23}mvcc${suffix}.svg`, mvcc(t.mvcc))
  mkdirSync(day24, { recursive: true })
  writeFileSync(`${day24}deadlock${suffix}.svg`, deadlock(t.deadlock))
  mkdirSync(day25, { recursive: true })
  writeFileSync(`${day25}b-tree${suffix}.svg`, btree(t.btree))
}
// ---- Days 26-30: boxes and arrows ----
function boxes(d) {
  const w = 720
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${d.h}" width="${w}" height="${d.h}" role="img" aria-label="${esc(d.aria)}">
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.muted}"/></marker></defs>
<rect width="${w}" height="${d.h}" rx="14" fill="${C.bg}"/>`
  for (const [x1, y1, x2, y2, label, lx, ly] of d.arrows ?? []) {
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.muted}" stroke-width="1.5" marker-end="url(#a)"/>`
    if (label) s += `<text x="${lx}" y="${ly}" fill="${C.muted}" font-size="12" text-anchor="middle" ${SANS}>${esc(label)}</text>`
  }
  for (const [x, y, bw, bh, color, title, ...lines] of d.boxes) {
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="none" stroke="${color}" stroke-width="1.5"/>`
    s += `<text x="${x + bw / 2}" y="${y + 24}" fill="${color}" font-size="14" font-weight="600" text-anchor="middle" ${SANS}>${esc(title)}</text>`
    lines.forEach((line, i) => (s += `<text x="${x + bw / 2}" y="${y + 46 + i * 18}" fill="${C.text}" font-size="12" text-anchor="middle" ${SANS}>${esc(line)}</text>`))
  }
  ;(d.captions ?? []).forEach((c, i) => (s += `<text x="${w / 2}" y="${d.h - 20 - (d.captions.length - 1 - i) * 18}" fill="${C.muted}" font-size="12" text-anchor="middle" ${SANS}>${esc(c)}</text>`))
  return s + '</svg>\n'
}

const scaling = t => ({
  h: 280, aria: t[0],
  boxes: [
    [30, 40, 190, 150, C.row, t[1], t[2], t[3]],
    [420, 30, 150, 66, C.col, 'primary', t[4]],
    [300, 150, 150, 66, C.cell, t[5] + ' 1', t[6]],
    [540, 150, 150, 66, C.cell, t[5] + ' 2', t[6]],
  ],
  arrows: [[470, 96, 390, 148, t[7], 386, 118], [520, 96, 600, 148, t[7], 608, 118]],
  captions: [t[8]],
})
const roles = t => ({
  h: 270, aria: t[0],
  boxes: [
    [30, 70, 170, 110, C.row, 'employees', t[1], 'salary · manager_id'],
    [280, 30, 180, 76, C.col, 'staff_directory', t[2]],
    [530, 30, 160, 76, C.cell, 'staff_reader', 'SELECT (view)'],
    [530, 150, 160, 76, C.cell, 'finance_reader', t[3]],
  ],
  arrows: [[200, 100, 278, 70], [460, 68, 528, 68], [610, 150, 610, 108, t[4], 660, 132], [200, 160, 528, 190, t[5], 360, 196]],
  captions: [t[6]],
})
const trigger = t => ({
  h: 230, aria: t[0],
  boxes: [
    [30, 60, 180, 80, C.col, 'UPDATE', t[1]],
    [270, 60, 180, 80, C.cell, 'trigger', 'salary_change_log'],
    [510, 60, 180, 80, C.row, 'salary_audit', t[2]],
  ],
  arrows: [[210, 100, 268, 100], [450, 100, 508, 100]],
  captions: [t[3]],
})
const stores = t => ({
  h: 250, aria: t[0],
  boxes: [
    [24, 40, 156, 140, C.col, t[1], 'id | name | floor', ' 1 | Art  | 2', t[5]],
    [196, 40, 156, 140, C.row, t[2], '{"level": 3,', ' "coins": 40}', t[6]],
    [368, 40, 156, 140, C.cell, t[3], 'session:42', '→ "Hana"', t[7]],
    [540, 40, 156, 140, C.muted, t[4], 'Hana — Emre', 'Emre — Marek', t[8]],
  ],
  captions: [t[9]],
})
const recovery = t => ({
  h: 240, aria: t[0],
  boxes: [
    [30, 50, 170, 90, C.col, t[1], '02:00', t[2]],
    [275, 50, 170, 90, C.row, t[3], t[4], t[5]],
    [520, 50, 170, 90, C.cell, t[6], '13:59', t[7]],
  ],
  arrows: [[200, 95, 273, 95], [445, 95, 518, 95]],
  captions: [t[8]],
})

const more = {
  en: {
    scaling: ['One bigger server, or a primary with two read replicas', 'vertical', 'one bigger machine', 'more CPU, memory, disk', 'all writes', 'replica', 'reads only', 'changes', 'Horizontal scaling: a replica can be a moment behind the primary.'],
    roles: ['A view without salaries read by one role, three columns read by another', 'the whole table', 'no salary column', '+ 3 columns', 'member of', '3 columns', 'Each role can reach only what an arrow gives it.'],
    trigger: ['An update fires a trigger that writes an audit row', 'SET salary = …', 'who, when, old, new', 'Change and note are one transaction: both happen or neither does.'],
    stores: ['Four shapes of storing data: table, document, key-value and graph', 'relational', 'document', 'key-value', 'graph', 'rules, joins', 'shape varies', 'one fast lookup', 'follow links', 'Choose by the question you must answer, not by fashion.'],
    recovery: ['A nightly full backup, then the log of changes, then a chosen moment', 'full backup', 'the whole database', 'WAL', 'every change since', 'kept in order', 'restore to', 'just before the mistake', 'Backup + log = the database as it was at any minute in between.'],
  },
  tr: {
    scaling: ['Ya daha büyük tek sunucu, ya da iki okuma kopyalı bir primary', 'dikey', 'daha büyük bir makine', 'daha çok CPU, bellek, disk', 'bütün yazmalar', 'kopya', 'yalnız okuma', 'değişiklikler', 'Yatay ölçekleme: kopya primary\'nin bir an gerisinde olabilir.'],
    roles: ['Maaşsız view bir rol tarafından, üç sütun başka bir rol tarafından okunuyor', 'tablonun tamamı', 'maaş sütunu yok', '+ 3 sütun', 'üyesi', '3 sütun', 'Her rol yalnızca bir okun verdiği yere ulaşabilir.'],
    trigger: ['Bir güncelleme, denetim satırı yazan trigger\'ı tetikler', 'SET salary = …', 'kim, ne zaman, eski, yeni', 'Değişiklik ve not tek transaction: ya ikisi de olur ya hiçbiri.'],
    stores: ['Veri saklamanın dört biçimi: tablo, belge, anahtar-değer ve çizge', 'ilişkisel', 'belge', 'anahtar-değer', 'çizge', 'kurallar, join', 'biçim değişir', 'tek hızlı arama', 'bağları izle', 'Modaya göre değil, cevaplaman gereken soruya göre seç.'],
    recovery: ['Gece alınan tam yedek, ardından değişiklik günlüğü, ardından seçilen an', 'tam yedek', 'veritabanının tamamı', 'WAL', 'o günden beri', 'sırayla saklanır', 'şuraya dön', 'hatadan hemen önce', 'Yedek + günlük = aradaki herhangi bir dakikadaki veritabanı.'],
  },
}
const day26 = fileURLToPath(new URL('../../days/day26-explain-and-large-data/', import.meta.url))
const day27 = fileURLToPath(new URL('../../days/day27-views-roles-and-grant/', import.meta.url))
const day28 = fileURLToPath(new URL('../../days/day28-functions-and-triggers/', import.meta.url))
const day29 = fileURLToPath(new URL('../../days/day29-jsonb-nosql-cap/', import.meta.url))
const day30 = fileURLToPath(new URL('../../days/day30-backup-migrations-and-cloud/', import.meta.url))
for (const [lang, t] of Object.entries(more)) {
  const suffix = lang === 'en' ? '' : `.${lang}`
  writeFileSync(`${day26}scaling${suffix}.svg`, boxes(scaling(t.scaling)))
  writeFileSync(`${day27}roles${suffix}.svg`, boxes(roles(t.roles)))
  writeFileSync(`${day28}trigger${suffix}.svg`, boxes(trigger(t.trigger)))
  writeFileSync(`${day29}stores${suffix}.svg`, boxes(stores(t.stores)))
  writeFileSync(`${day30}recovery${suffix}.svg`, boxes(recovery(t.recovery)))
}
console.log('✓ diagrams written to', day01)
