import { copyFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages serves 404.html for unknown paths. Copying the built
 * index.html there lets the BrowserRouter handle deep links such as
 * /Runekrest/product/chronos-rune-watch on a hard refresh.
 */
function spaFallback() {
  let outDir = 'dist'
  return {
    name: 'runekrest-spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const indexFile = resolve(outDir, 'index.html')
      try {
        await access(indexFile)
        await copyFile(indexFile, resolve(outDir, '404.html'))
      } catch {
        // Build output missing or not writable — nothing to copy.
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), spaFallback()],
  base: '/Runekrest/',
})
