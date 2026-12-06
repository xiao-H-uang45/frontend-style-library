#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const REPO_ROOT = resolve(import.meta.dirname, '..')

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function collectThirdPartyNotices(absRoot) {
  const sections = []

  const addFile = (label, relPath) => {
    const abs = join(absRoot, relPath)
    if (!existsSync(abs)) {
      throw new Error(`Missing required license/notice file for standalone export: ${relPath}`)
    }
    sections.push(`=== ${label} (${relPath}) ===\n${readFileSync(abs, 'utf8').trim()}`)
  }

  addFile('Vue Runtime License', 'node_modules/vue/LICENSE')
  addFile('Reka UI License', 'node_modules/reka-ui/LICENSE')
  if (existsSync(join(absRoot, 'node_modules/reka-ui/NOTICE'))) {
    addFile('Reka UI Upstream NOTICE', 'node_modules/reka-ui/NOTICE')
  }

  addFile('Fusion Pixel Font OFL', 'styles/pixel-art/assets/fonts/fusion-pixel/OFL.txt')
  const upstreamLicDir = join(absRoot, 'styles/pixel-art/assets/fonts/fusion-pixel/LICENSES')
  if (existsSync(upstreamLicDir)) {
    for (const fileName of readdirSync(upstreamLicDir).sort()) {
      addFile(`Fusion Pixel Upstream (${fileName})`, `styles/pixel-art/assets/fonts/fusion-pixel/LICENSES/${fileName}`)
    }
  }

  return sections.join('\n\n')
}

export function verifyStandaloneHtml(html) {
  const problems = []
  if (/<script[^>]+src=/i.test(html)) {
    problems.push('Standalone HTML must not contain external <script src="..."> tags')
  }
  if (/<link[^>]+rel=["']stylesheet["']/i.test(html)) {
    problems.push('Standalone HTML must not contain external <link rel="stylesheet"> tags')
  }
  if (/url\(\s*['"]?(?!data:)[^'")\s]+\.woff2['"]?\s*\)/i.test(html)) {
    problems.push('Standalone HTML contains unembedded .woff2 font URL')
  }
  if (/(?:href|src)=["']https?:\/\//i.test(html)) {
    problems.push('Standalone HTML contains external http(s) href/src reference')
  }
  if (!html.includes('data:font/woff2;base64,')) {
    problems.push('Standalone HTML is missing embedded Base64 woff2 font (data:font/woff2;base64,)')
  }
  if (!html.includes('THIRD PARTY NOTICES')) {
    problems.push('Standalone HTML is missing THIRD PARTY NOTICES block')
  }
  if (!html.includes('Yuxi (Evan) You')) {
    problems.push('Standalone HTML is missing Vue MIT license notice')
  }
  if (!html.includes('UnoVue') && !html.includes('Reka UI')) {
    problems.push('Standalone HTML is missing Reka UI MIT license notice')
  }
  if (!html.includes('SIL OPEN FONT LICENSE')) {
    problems.push('Standalone HTML is missing Fusion Pixel SIL OFL license notice')
  }
  return { ok: problems.length === 0, problems }
}

export function exportStandaloneWorkbench({
  root = REPO_ROOT,
  buildDir = 'dist-v2/build',
  outputFile = 'dist-v2/workbench-standalone.html'
} = {}) {
  const absRoot = resolve(root)
  const absBuildDir = resolve(absRoot, buildDir)
  const absIndexHtml = join(absBuildDir, 'index.html')
  const absOut = resolve(absRoot, outputFile)

  if (!existsSync(absIndexHtml)) {
    throw new Error(`Missing Vite build output: ${absIndexHtml}. Run "npm run v2:workbench:build" first.`)
  }

  const fontAbsPath = join(
    absRoot,
    'styles/pixel-art/assets/fonts/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.woff2'
  )
  if (!existsSync(fontAbsPath)) {
    throw new Error(`Missing font binary: ${fontAbsPath}`)
  }
  const fontBase64 = readFileSync(fontAbsPath).toString('base64')
  const fontDataUri = `data:font/woff2;base64,${fontBase64}`

  let html = readFileSync(absIndexHtml, 'utf8')

  // Inline all module scripts
  html = html.replace(
    /<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)><\/script>/g,
    (_, pre, srcPath, post) => {
      const cleanPath = srcPath.replace(/^\.\//, '')
      const absJs = join(absBuildDir, cleanPath)
      if (!existsSync(absJs)) {
        throw new Error(`Referenced script asset not found: ${absJs}`)
      }
      const js = readFileSync(absJs, 'utf8').replaceAll('</script', '<\\/script')
      const attrs = `${pre} ${post}`.replace(/\bcrossorigin\b/g, '').trim()
      return `<script${attrs ? ' ' + attrs : ''}>${js}</script>`
    }
  )

  // Inline all stylesheets and embed referenced woff2 fonts
  html = html.replace(
    /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
    (_, hrefPath) => {
      const cleanPath = hrefPath.replace(/^\.\//, '')
      const absCss = join(absBuildDir, cleanPath)
      if (!existsSync(absCss)) {
        throw new Error(`Referenced stylesheet asset not found: ${absCss}`)
      }
      let css = readFileSync(absCss, 'utf8')
      css = css.replace(/url\((['"]?)(?!data:)([^'")\s]+\.woff2)\1\)/g, (__, _q, fontUrl) => {
        const resolvedFont = resolve(dirname(absCss), fontUrl)
        const b64 = existsSync(resolvedFont)
          ? readFileSync(resolvedFont).toString('base64')
          : fontBase64
        return `url(data:font/woff2;base64,${b64})`
      })
      css = css.replaceAll('</style', '<\\/style')
      return `<style>${css}</style>`
    }
  )

  // Catch any Vite-emitted ./assets/*.woff2 strings anywhere in the bundle
  html = html.replace(/\.\/assets\/[A-Za-z0-9_.-]+\.woff2/g, match => {
    const absFont = join(absBuildDir, match.slice(2))
    if (existsSync(absFont)) {
      return `data:font/woff2;base64,${readFileSync(absFont).toString('base64')}`
    }
    return fontDataUri
  })

  // Embed complete THIRD PARTY NOTICES
  const notices = collectThirdPartyNotices(absRoot).replaceAll('-->', '-- >')
  html = html.replace('</head>', `<!-- THIRD PARTY NOTICES\n${notices}\n-->\n</head>`)

  const check = verifyStandaloneHtml(html)
  if (!check.ok) {
    throw new Error(`Standalone HTML verification failed:\n- ${check.problems.join('\n- ')}`)
  }

  mkdirSync(dirname(absOut), { recursive: true })
  const outBuf = Buffer.from(html, 'utf8')
  writeFileSync(absOut, outBuf)

  return {
    ok: true,
    outputPath: absOut,
    bytes: outBuf.length,
    sha256: sha256Buffer(outBuf),
    checks: {
      zeroExternalScripts: true,
      zeroExternalStylesheets: true,
      embeddedBase64Woff2: true,
      thirdPartyNoticesEmbedded: true
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const result = exportStandaloneWorkbench()
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
