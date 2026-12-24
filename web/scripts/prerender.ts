// After the build, make every page readable by search engines and link previews.
//
// The website draws itself with JavaScript, so the HTML a crawler downloads first has an empty
// <div id="root">. This plugin writes, for every route, a page that already contains the lesson
// text (the app replaces it as soon as it starts), plus what crawlers look for:
//   - a <title>, description, canonical link, Open Graph / Twitter tags and schema.org data
//   - sitemap.xml and robots.txt
//   - a real 404 page (the old "send everything to the app" rule answered 200 to any address,
//     including /robots.txt, which confuses crawlers)
// English only: the language switch lives in the browser, so there is one URL per page.

import type { Plugin } from 'vite'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeStringify from 'rehype-stringify'

const SITE = (process.env.SITE_URL ?? 'https://database.suleymankilinc.com').replace(/\/$/, '')
const MAIN_SITE = 'https://suleymankilinc.com'
const REPO = 'https://github.com/SuleymanKilincc/paper-lantern-studio-db'
const COURSE_NAME = 'Paper Lantern · Learn Databases in 30 Days'
const AUTHOR = { '@type': 'Person', name: 'Süleyman Kılınç', url: MAIN_SITE }

interface Item {
  kind: 'day' | 'appendix'
  /** "/day/1/" or "/appendix/a/" */
  path: string
  /** "days/day01-your-first-table" */
  dir: string
  label: string
  title: string
  summary: string
  markdown: string
  images: string[]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function markdownToHtml(md: string) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeStringify)
    .process(md)
  return String(file)
}

function readItems(repoRoot: string): Item[] {
  const items: Item[] = []
  const folders = (dir: string, pattern: RegExp) =>
    existsSync(join(repoRoot, dir)) ? readdirSync(join(repoRoot, dir)).filter(n => pattern.test(n)).sort() : []

  for (const folder of folders('days', /^day\d{2}-/)) {
    const dir = `days/${folder}`
    const meta = JSON.parse(readFileSync(join(repoRoot, dir, 'day.json'), 'utf8'))
    items.push({
      kind: 'day',
      path: `/day/${meta.day}/`,
      dir,
      label: `Day ${meta.day}`,
      title: `Day ${meta.day} · ${meta.title.en} · Paper Lantern`,
      summary: meta.summary.en,
      markdown: readFileSync(join(repoRoot, dir, 'README.md'), 'utf8'),
      images: readdirSync(join(repoRoot, dir)).filter(n => n.endsWith('.svg') && !n.endsWith('.tr.svg')),
    })
  }
  for (const folder of folders('appendix', /^[a-z]-/)) {
    const dir = `appendix/${folder}`
    const meta = JSON.parse(readFileSync(join(repoRoot, dir, 'meta.json'), 'utf8'))
    items.push({
      kind: 'appendix',
      path: `/appendix/${meta.id}/`,
      dir,
      label: `Appendix ${String(meta.id).toUpperCase()}`,
      title: `${meta.title.en} · Paper Lantern`,
      summary: meta.summary.en,
      markdown: readFileSync(join(repoRoot, dir, 'README.md'), 'utf8'),
      images: [],
    })
  }
  return items
}

/** Relative links and images in a README must work on the website, not on GitHub. */
function rewriteLinks(md: string, item: Item, routes: Map<string, string>) {
  const here = (target: string) => posix.normalize(posix.join(item.dir, target))
  const isAbsolute = (s: string) => /^[a-z][a-z0-9+.-]*:/i.test(s)

  return md
    .replace(/^>.*\]\(README(\.tr)?\.md\)\s*$/m, '') // the "Türkçe" line: the site has its own language switch
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt: string, src: string) =>
      isAbsolute(src) ? m : `![${alt}](/img/${item.dir.split('/')[1]}/${src})`,
    )
    .replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text: string, href: string) => {
      if (isAbsolute(href) || href.startsWith('#')) return m
      const [path, hash] = href.split('#')
      const full = here(path)
      const folder = full.replace(/\/README(\.tr)?\.md$/, '')
      const suffix = hash ? `#${hash}` : ''
      if (full !== folder && routes.has(folder)) return `[${text}](${routes.get(folder)}${suffix})`
      return `[${text}](${REPO}/blob/main/${full}${suffix})`
    })
}

function withHead(html: string, o: { title: string; description: string; path: string; ld?: object; noindex?: boolean }) {
  const url = SITE + o.path
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Paper Lantern" />`,
    `<meta property="og:title" content="${esc(o.title)}" />`,
    `<meta property="og:description" content="${esc(o.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:locale:alternate" content="tr_TR" />`,
    `<meta property="og:image" content="${SITE}/og.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(o.title)}" />`,
    `<meta name="twitter:description" content="${esc(o.description)}" />`,
    o.noindex ? `<meta name="robots" content="noindex" />` : '',
    o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ')

  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(o.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, () => `<meta name="description" content="${esc(o.description)}"`)
    .replace('</head>', () => `    ${tags}\n  </head>`)
}

const withBody = (html: string, inner: string) =>
  html.replace('<div id="root"></div>', () => `<div id="root"><div class="static-page">${inner}</div></div>`)

const topLinks = `<p><a href="/">paper-lantern.db</a> · <a href="${MAIN_SITE}">← suleymankilinc.com</a> · <a href="${REPO}">GitHub</a></p>`

export function prerender(): Plugin {
  let root = ''
  let outDir = ''
  return {
    name: 'paper-lantern-prerender',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const repoRoot = resolve(root, '..')
      const template = readFileSync(join(outDir, 'index.html'), 'utf8')
      const items = readItems(repoRoot)
      const routes = new Map(items.map(i => [i.dir, i.path]))
      const baseDescription = (template.match(/<meta name="description" content="([^"]*)"/) ?? [])[1] ?? ''
      const write = (rel: string, content: string) => {
        mkdirSync(join(outDir, rel, '..'), { recursive: true })
        writeFileSync(join(outDir, rel), content)
      }

      // Images that lessons show: copied next to the pages, so crawler HTML points at our own files.
      for (const it of items)
        for (const img of it.images) {
          const to = join(outDir, 'img', it.dir.split('/')[1], img)
          mkdirSync(join(to, '..'), { recursive: true })
          copyFileSync(join(repoRoot, it.dir, img), to)
        }

      const course = {
        '@type': 'Course',
        name: COURSE_NAME,
        description: baseDescription,
        url: `${SITE}/`,
        inLanguage: ['en', 'tr'],
        isAccessibleForFree: true,
        educationalLevel: 'Beginner',
        teaches: 'PostgreSQL and database design',
        provider: AUTHOR,
      }

      // Home
      const days = items.filter(i => i.kind === 'day')
      const apps = items.filter(i => i.kind === 'appendix')
      const list = (xs: Item[]) =>
        `<ul>${xs.map(i => `<li><a href="${i.path}">${esc(i.label)} — ${esc(i.title.split(' · ')[1] ?? i.title)}</a>: ${esc(i.summary)}</li>`).join('')}</ul>`
      const homeInner = `${topLinks}<h1>${esc(COURSE_NAME)}</h1><p>${esc(baseDescription)}</p>
<p>Each day starts with a real problem at a small game studio, explains the idea behind it, and shows only the SQL it needs. The SQL runs on a real PostgreSQL inside the page, in your browser. Lessons are available in English and Turkish.</p>
<h2>Days</h2>${list(days)}<h2>Appendix</h2>${list(apps)}
<p>Built by <a href="${MAIN_SITE}">Süleyman Kılınç</a>.</p>`
      write(
        'index.html',
        withBody(withHead(template, { title: COURSE_NAME, description: baseDescription, path: '/', ld: { '@context': 'https://schema.org', ...course } }), homeInner),
      )

      // Lessons and appendices
      for (const it of items) {
        const html = await markdownToHtml(rewriteLinks(it.markdown, it, routes))
        const sameKind = items.filter(x => x.kind === it.kind)
        const at = sameKind.indexOf(it)
        const prev = sameKind[at - 1]
        const next = sameKind[at + 1]
        const nav = `<p>${prev ? `<a href="${prev.path}">← ${esc(prev.label)}</a> · ` : ''}<a href="/">All days</a>${next ? ` · <a href="${next.path}">${esc(next.label)} →</a>` : ''}</p>`
        const inner = `${topLinks}<article class="lesson">${html}</article>${nav}`
        const page = withHead(template, {
          title: it.title,
          description: it.summary,
          path: it.path,
          ld: {
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: it.title.replace(/ · Paper Lantern$/, ''),
            description: it.summary,
            url: SITE + it.path,
            inLanguage: 'en',
            learningResourceType: it.kind === 'day' ? 'lesson' : 'appendix',
            educationalLevel: 'Beginner',
            isPartOf: { '@type': 'Course', name: COURSE_NAME, url: `${SITE}/` },
            author: AUTHOR,
          },
        })
        // A lesson page with almost no text means the Markdown step silently failed: stop the build,
        // because crawlers would see an empty page again.
        const words = inner.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
        if (words < 100) throw new Error(`prerender: ${it.path} has only ${words} words of text; the lesson was not rendered`)
        write(`${it.path.slice(1)}index.html`, withBody(page, inner))
      }

      // A real 404 (the app shows its own "not found" message for unknown lessons)
      write(
        '404.html',
        withBody(
          withHead(template, { title: `Page not found · Paper Lantern`, description: baseDescription, path: '/404', noindex: true }),
          `${topLinks}<h1>Page not found</h1><p>This page does not exist. <a href="/">Back to the course</a>.</p>`,
        ),
      )

      // Crawler files
      const urls = ['/', ...items.map(i => i.path)]
      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      )
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}
