import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const repoRoot = resolve(import.meta.dirname)

export default defineConfig({
  root: resolve(repoRoot, 'workbench'),
  base: './',
  plugins: [vue()],
  server: {
    fs: {
      allow: [repoRoot]
    }
  },
  build: {
    outDir: resolve(repoRoot, 'dist-v2/build'),
    emptyOutDir: true
  }
})
