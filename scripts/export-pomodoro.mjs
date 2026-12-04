import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import assert from 'node:assert/strict'
const root = resolve('dist-pomodoro')
let html = readFileSync(`${root}/index.html`,'utf8')
const localFile = path => { const file = resolve(root,path.replace(/^\.\//,'')); assert.ok(file.startsWith(root+'/')); return file }
html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,path)=>`<script type="module">${readFileSync(localFile(path),'utf8').replaceAll('</script','<\\/script')}</script>`)
html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
  const file = localFile(path)
  const css = readFileSync(file,'utf8').replace(/url\((['"]?)(?!data:)([^'")]+\.woff2)\1\)/g,(_,quote,url)=>`url(data:font/woff2;base64,${readFileSync(resolve(dirname(file),url)).toString('base64')})`)
  return `<style>${css}</style>`
})
const fontDir = 'styles/pixel-art/assets/fonts/fusion-pixel'
const licenses = ['node_modules/vue/LICENSE',`${fontDir}/OFL.txt`,...readdirSync(`${fontDir}/LICENSES`).map(name=>`${fontDir}/LICENSES/${name}`)]
html = html.replace('</head>',`<!-- THIRD PARTY NOTICES\n${licenses.map(path=>`${path}\n${readFileSync(path,'utf8')}`).join('\n\n').replaceAll('-->','-- >')}\n--></head>`)
assert.ok(!/<(?:script[^>]*src|link[^>]*href)=/.test(html),'External runtime reference remains')
assert.ok(html.includes('data:font/woff2;base64,'),'Font was not embedded')
const output = process.argv[2] ?? 'pomodoro.html'
writeFileSync(output,html)
console.log(`Exported ${output} (${Buffer.byteLength(html)} bytes): independent app, embedded font, retained notices; browser persistence varies for file URLs.`)
