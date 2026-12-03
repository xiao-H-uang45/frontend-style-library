import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({ plugins:[vue()], build:{ outDir:'dist-library', lib:{ entry:'styles/pixel-art/entry.ts', formats:['es'], fileName:'meadow', cssFileName:'meadow' }, rolldownOptions:{ external:['vue'] } } })
