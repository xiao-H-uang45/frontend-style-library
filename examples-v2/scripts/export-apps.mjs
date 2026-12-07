#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const REPO_ROOT = resolve(import.meta.dirname, '../..')

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function collectNotices(absRoot, { includeFusionPixelFont = false } = {}) {
  const sections = []
  const addFile = (label, relPath) => {
    const abs = join(absRoot, relPath)
    if (!existsSync(abs)) {
      throw new Error(`Missing required license/notice file: ${relPath}`)
    }
    sections.push(`=== ${label} (${relPath}) ===\n${readFileSync(abs, 'utf8').trim()}`)
  }

  addFile('Vue Runtime License', 'node_modules/vue/LICENSE')
  addFile('Reka UI License', 'node_modules/reka-ui/LICENSE')
  if (existsSync(join(absRoot, 'node_modules/reka-ui/NOTICE'))) {
    addFile('Reka UI Upstream NOTICE', 'node_modules/reka-ui/NOTICE')
  }

  if (includeFusionPixelFont) {
    addFile('Fusion Pixel Font OFL', 'styles/pixel-art/assets/fonts/fusion-pixel/OFL.txt')
    const upstreamLicDir = join(absRoot, 'styles/pixel-art/assets/fonts/fusion-pixel/LICENSES')
    if (existsSync(upstreamLicDir)) {
      for (const fileName of readdirSync(upstreamLicDir).sort()) {
        addFile(
          `Fusion Pixel Upstream (${fileName})`,
          `styles/pixel-art/assets/fonts/fusion-pixel/LICENSES/${fileName}`
        )
      }
    }
  }

  return sections.join('\n\n')
}

export function verifyStandaloneAppHtml(html, { expectEmbeddedFont = false } = {}) {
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
  if (expectEmbeddedFont && !html.includes('data:font/woff2;base64,')) {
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
  if (expectEmbeddedFont && !html.includes('SIL OPEN FONT LICENSE')) {
    problems.push('Standalone HTML is missing Fusion Pixel SIL OFL license notice')
  }
  return { ok: problems.length === 0, problems }
}

export function exportSingleStandaloneApp({
  root = REPO_ROOT,
  appId,
  buildDir,
  outputFile,
  expectEmbeddedFont = false
}) {
  const absRoot = resolve(root)
  const absBuildDir = resolve(absRoot, buildDir)
  const absIndexHtml = join(absBuildDir, 'index.html')
  const absOut = resolve(absRoot, outputFile)

  if (!existsSync(absIndexHtml)) {
    throw new Error(`Missing Vite build output for ${appId}: ${absIndexHtml}. Run "npm run v2:build:apps" first.`)
  }

  let fallbackFontBase64 = null
  if (expectEmbeddedFont) {
    const fontAbsPath = join(
      absRoot,
      'styles/pixel-art/assets/fonts/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.woff2'
    )
    if (!existsSync(fontAbsPath)) {
      throw new Error(`Missing font binary: ${fontAbsPath}`)
    }
    fallbackFontBase64 = readFileSync(fontAbsPath).toString('base64')
  }

  let html = readFileSync(absIndexHtml, 'utf8')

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
          : fallbackFontBase64
        if (!b64) {
          throw new Error(`Referenced font file not found: ${resolvedFont}`)
        }
        return `url(data:font/woff2;base64,${b64})`
      })
      css = css.replaceAll('</style', '<\\/style')
      return `<style>${css}</style>`
    }
  )

  if (fallbackFontBase64) {
    html = html.replace(/\.\/assets\/[A-Za-z0-9_.-]+\.woff2/g, match => {
      const absFont = join(absBuildDir, match.slice(2))
      if (existsSync(absFont)) {
        return `data:font/woff2;base64,${readFileSync(absFont).toString('base64')}`
      }
      return `data:font/woff2;base64,${fallbackFontBase64}`
    })
  }

  const notices = collectNotices(absRoot, { includeFusionPixelFont: expectEmbeddedFont }).replaceAll('-->', '-- >')
  html = html.replace('</head>', `<!-- THIRD PARTY NOTICES\n${notices}\n-->\n</head>`)

  const check = verifyStandaloneAppHtml(html, { expectEmbeddedFont })
  if (!check.ok) {
    throw new Error(`Standalone HTML verification failed for ${appId}:\n- ${check.problems.join('\n- ')}`)
  }

  mkdirSync(dirname(absOut), { recursive: true })
  const outBuf = Buffer.from(html, 'utf8')
  writeFileSync(absOut, outBuf)

  return {
    appId,
    ok: true,
    outputPath: absOut,
    bytes: outBuf.length,
    sha256: sha256Buffer(outBuf),
    expectEmbeddedFont
  }
}

export function exportAllV2Apps(root = REPO_ROOT) {
  const apps = [
    {
      appId: 'pomodoro-v2',
      buildDir: 'dist-v2/pomodoro-v2-build',
      outputFile: 'dist-v2/pomodoro-v2-standalone.html',
      expectEmbeddedFont: true
    },
    {
      appId: 'reading-v2',
      buildDir: 'dist-v2/reading-v2-build',
      outputFile: 'dist-v2/reading-v2-standalone.html',
      expectEmbeddedFont: false
    }
  ]

  const results = apps.map(cfg => exportSingleStandaloneApp({ root, ...cfg }))
  return { ok: true, results }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const report = exportAllV2Apps()
    console.log(JSON.stringify(report, null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
