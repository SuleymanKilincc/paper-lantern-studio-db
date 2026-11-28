import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// The lessons live one level up, in ../days and ../appendix. The dev server must be allowed to read them.
const repoRoot = fileURLToPath(new URL('..', import.meta.url))

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

/**
 * After the build, write dist/day/N/index.html (and one per appendix): the same app, but with the
 * page's own <title> and description already in the HTML. The tab shows the right title before
 * any JavaScript runs, and shared links get a proper preview.
 */
function routePages(): Plugin {
  return {
    name: 'paper-lantern-route-pages',
    apply: 'build',
    closeBundle() {
      const dist = fileURLToPath(new URL('./dist/', import.meta.url))
      const html = readFileSync(join(dist, 'index.html'), 'utf8')
      const pages: { route: string; title: string; description: string }[] = []

      for (const folder of readdirSync(join(repoRoot, 'days'))) {
        const file = join(repoRoot, 'days', folder, 'day.json')
        if (!existsSync(file)) continue
        const m = JSON.parse(readFileSync(file, 'utf8'))
        pages.push({ route: `day/${m.day}`, title: `Day ${m.day} · ${m.title.en} · Paper Lantern`, description: m.summary.en })
      }
      for (const folder of readdirSync(join(repoRoot, 'appendix'))) {
        const file = join(repoRoot, 'appendix', folder, 'meta.json')
        if (!existsSync(file)) continue
        const m = JSON.parse(readFileSync(file, 'utf8'))
        pages.push({ route: `appendix/${m.id}`, title: `${m.title.en} · Paper Lantern`, description: m.summary.en })
      }

      for (const p of pages) {
        const page = html
          .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(p.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escapeHtml(p.description)}"`)
        mkdirSync(join(dist, p.route), { recursive: true })
        writeFileSync(join(dist, p.route, 'index.html'), page)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), routePages()],
  server: { fs: { allow: [repoRoot] } },
  // PGlite ships its own WebAssembly files; Vite must not pre-bundle it.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
})
