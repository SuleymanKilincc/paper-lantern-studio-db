// Generates the SVG diagrams used by the lessons, in English and Turkish, from one layout.
// Run: node scripts/make-diagrams.mjs   (from web/)
// The SVGs carry their own dark background so they read well on GitHub's light and dark themes.

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const day01 = fileURLToPath(new URL('../../days/day01-your-first-table/', import.meta.url))
const day05 = fileURLToPath(new URL('../../days/day05-relationships/', import.meta.url))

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

const text = {
  en: {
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
  },
  tr: {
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
  },
}

for (const [lang, t] of Object.entries(text)) {
  const suffix = lang === 'en' ? '' : `.${lang}`
  writeFileSync(`${day01}anatomy${suffix}.svg`, anatomy(t.anatomy))
  writeFileSync(`${day01}slicing${suffix}.svg`, slicing(t.slicing))
  writeFileSync(`${day05}relationship${suffix}.svg`, relationship(t.relationship))
}
console.log('✓ diagrams written to', day01)
