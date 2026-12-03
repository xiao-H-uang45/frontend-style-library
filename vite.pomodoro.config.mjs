import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
export default defineConfig({root:'examples/pomodoro',base:'./',plugins:[vue()],build:{outDir:'../../dist-pomodoro',emptyOutDir:true}})
