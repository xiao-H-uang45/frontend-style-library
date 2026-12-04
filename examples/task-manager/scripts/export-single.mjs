import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const root = process.cwd()
let html = fs.readFileSync('dist/index.html', 'utf8')
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const code = fs.readFileSync(path.join(root, 'dist', src.replace(/^\.\//, '')), 'utf8')
  return `<script type="module">${code.replace(/<\/script/gi, '<\\/script')}</script>`
})
html = html.replace(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => `<style>${fs.readFileSync(path.join(root, 'dist', href.replace(/^\.\//, '')), 'utf8')}</style>`)
const licenseRoot = 'style-library/styles/pixel-art/assets/fonts/fusion-pixel'
const licenses = [
  { name: 'Vue · MIT license', text: fs.readFileSync(path.join(path.dirname(require.resolve('vue/package.json')), 'LICENSE'), 'utf8') },
  ...['OFL.txt', 'LICENSES/ark-pixel.txt', 'LICENSES/cubic-11.txt', 'LICENSES/galmuri.txt'].map(file => ({ name: `Fusion Pixel · ${file}`, text: fs.readFileSync(`${licenseRoot}/${file}`, 'utf8') }))
]
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
html = html.replace('</body>', `<template id="third-party-licenses">${licenses.map(l => `<section><h2>${escape(l.name)}</h2><pre>${escape(l.text)}</pre></section>`).join('')}</template></body>`)
if (/<(?:script|link)\b[^>]*(?:src|href)="(?:\.\/|\/|https?:)/i.test(html) || /url\(\s*["']?(?!data:)[^)]*\.(?:woff2?|png|svg)/i.test(html)) throw new Error('Single file still has external assets')
const output = process.argv[2] ?? 'task-manager.html'
fs.writeFileSync(output, html)
console.log(`Self-contained export: ${output} (${Buffer.byteLength(html)} bytes); Vue + font/upstream licenses included.`)
