import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const appRoot = resolve(import.meta.dirname)
const repoRoot = resolve(appRoot, '../..')

export default defineConfig({
  root: appRoot,
  base: './',
  plugins: [vue()],
  server: {
    fs: {
      allow: [repoRoot]
    }
  },
  build: {
    outDir: resolve(repoRoot, 'dist-v2/reading-v2-build'),
    emptyOutDir: true
  }
})
