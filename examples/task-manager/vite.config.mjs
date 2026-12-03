import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: { assetsInlineLimit: Infinity, cssCodeSplit: false, minify: 'oxc' },
  test: { environment: 'jsdom', environmentOptions: { jsdom: { url: 'http://localhost/' } }, setupFiles: ['./tests/setup.js'], include: ['tests/**/*.test.*'], fileParallelism: false }
})
