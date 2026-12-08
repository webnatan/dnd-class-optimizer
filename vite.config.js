import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

const OUT_DIR = 'docs' // GitHub Pages serves main:/docs

// GitHub Pages has no SPA rewrites: serving index.html as 404.html lets
// deep links like /dnd-class-optimizer load the app instead of a 404 page.
function spaFallback() {
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    closeBundle() {
      copyFileSync(resolve(OUT_DIR, 'index.html'), resolve(OUT_DIR, '404.html'))
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), spaFallback()],
  // Match your hosting subpath (e.g., GitHub Pages repo name)
  base: '/dnd2024-class-optimizer/',
  build: {
    outDir: OUT_DIR,
    emptyOutDir: true, // drop stale hashed bundles from previous builds
  },
})
