import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { prerender } from './scripts/prerender'

// The lessons live one level up, in ../days and ../appendix. The dev server must be allowed to read them.
const repoRoot = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig({
  // prerender(): after the build, writes crawler-readable pages, sitemap.xml, robots.txt and 404.html.
  plugins: [react(), tailwindcss(), prerender()],
  server: { fs: { allow: [repoRoot] } },
  // PGlite ships its own WebAssembly files; Vite must not pre-bundle it.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
})
