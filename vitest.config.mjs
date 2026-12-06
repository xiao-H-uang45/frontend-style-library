import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
export default defineConfig({ plugins:[vue()], test:{ include:['tests/*.spec.ts', 'core/**/*.spec.ts', 'styles/**/v2/extensions/**/*.spec.ts'], environment:'jsdom', pool:'threads', maxWorkers:1, isolate:true, setupFiles:['tests/dom-setup.ts'] } })
