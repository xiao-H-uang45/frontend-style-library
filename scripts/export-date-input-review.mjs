import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'

const output = resolve(process.argv[2] ?? '.local/p10/date-input-review.html')
const bundle = await build({
  configFile: false,
  root: resolve('apps/date-input-review'),
  base: './',
  plugins: [vue()],
  build: { write: false, modulePreload: false },
})
const files = new Map(bundle.output.map(item => [
  item.fileName, item.type === 'asset' ? String(item.source) : item.code,
]))
const asset = path => {
  const contents = files.get(path.replace(/^\.\//, ''))
  assert.ok(contents, `Build asset missing: ${path}`)
  return contents
}
let html = asset('index.html')
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, path) =>
    `<script type="module">${asset(path).replaceAll('</script', '<\\/script')}</script>`)
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, path) =>
    `<style>${asset(path)}</style>`)
const vueNotice = (await readFile('node_modules/vue/LICENSE', 'utf8')).replaceAll('-->', '-- >')
html = html.replace('</head>', `<!-- Vue license\n${vueNotice}\n--></head>`)
assert.match(html, /<script type="module">/)
assert.match(html, /<style>/)
assert.doesNotMatch(html, /<(?:script[^>]*\bsrc|link[^>]*\bhref)=/)
await mkdir(dirname(output), { recursive: true })
await writeFile(output, html)
console.log(`Exported ${output} (${Buffer.byteLength(html)} bytes)`)
