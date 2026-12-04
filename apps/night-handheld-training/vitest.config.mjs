import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))
const setup = fileURLToPath(new URL('../../tests/dom-setup.ts', import.meta.url))

export default defineConfig({
  root,
  plugins: [vue()],
  test: {
    include: ['training-app.test.ts'],
    environment: 'jsdom',
    setupFiles: [setup],
  },
})
