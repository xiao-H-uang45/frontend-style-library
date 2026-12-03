import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
const file = 'dist/index.html'
let html = readFileSync(file, 'utf8')
html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, path) => `<script type="module">${readFileSync('dist/' + path.replace(/^\.\//, ''), 'utf8').replaceAll('</script', '<\\/script')}</script>`)
html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, path) => {
  const font = readFileSync('public/fonts/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.woff2').toString('base64')
  const cssPath = 'dist/' + path.replace(/^\.\//, '')
  let css = readFileSync(cssPath, 'utf8').replaceAll('/fonts/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.woff2', `data:font/woff2;base64,${font}`)
  css=css.replace(/url\((['"]?)(?!data:)([^'")]+\.woff2)\1\)/g, (_, quote, url) => `url(data:font/woff2;base64,${readFileSync(resolve(dirname(cssPath),url)).toString('base64')})`)
  return `<style>${css}</style>`
})
// The component bundle can include a Vite-emitted font URL as well as the original
// public font URL. Inline either form so all exported views remain self-contained.
html=html.replace(/\.\/assets\/[A-Za-z0-9_.-]+\.woff2/g,path=>`data:font/woff2;base64,${readFileSync('dist/'+path.slice(2)).toString('base64')}`)
const licenseFiles = ['node_modules/vue/LICENSE', 'public/fonts/fusion-pixel/OFL.txt', ...readdirSync('public/fonts/fusion-pixel/LICENSES').map(p => 'public/fonts/fusion-pixel/LICENSES/' + p)]
const notices = licenseFiles.map(p => `${p}\n${readFileSync(p, 'utf8')}`).join('\n\n')
html = html.replace('</head>', `<!-- THIRD PARTY NOTICES\n${notices.replaceAll('-->', '-- >')}\n--></head>`)
writeFileSync('pixel-style-board.html', html)
const tomatoHtml = html.replace('</head>', '<meta name="style-factory-view" content="tomato"></head>').replace('<title>Frontend Style Factory · 像素风格实验室</title>', '<title>番茄小田 · 田园风格细化样板</title>')
writeFileSync('tomato-meadow-preview.html', tomatoHtml)
const componentsHtml = html.replace('</head>', '<meta name="style-factory-view" content="components"></head>').replace('<title>Frontend Style Factory · 像素风格实验室</title>', '<title>田园 Design System · 组件与规范工作台</title>')
writeFileSync('component-workbench.html',componentsHtml)
console.log('Exported pixel-style-board.html: app, font, 6 source previews and notices embedded; no external runtime assets.')
console.log('Exported tomato-meadow-preview.html: opens the focused tomato meadow study.')
console.log('Exported component-workbench.html: opens the component and token workbench.')
