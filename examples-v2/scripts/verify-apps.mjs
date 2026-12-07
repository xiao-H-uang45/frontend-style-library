#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { auditCssFile } from '../../factory/lib/css-audit.mjs'
import { verifyConsumer } from '../../factory/sync-consumer.mjs'
import { verifyStandaloneAppHtml } from './export-apps.mjs'

const REPO_ROOT = resolve(import.meta.dirname, '../..')

function loadStyleKnownVars(absRoot, styleId) {
  const tokensPath = join(absRoot, 'styles', styleId, 'v2', 'tokens.json')
  const stylePath = join(absRoot, 'styles', styleId, 'v2', 'style.json')
  const tokenDoc = JSON.parse(readFileSync(tokensPath, 'utf8'))
  const styleMeta = JSON.parse(readFileSync(stylePath, 'utf8'))
  return new Set([
    ...Object.keys(tokenDoc.tokens || {}).map(k => `--sf-${k}`),
    ...Object.values(tokenDoc.businessThemes || {}).flatMap(m => Object.keys(m || {}).map(k => `--sf-${k}`)),
    ...Object.keys(styleMeta.legacyAliases || {}).map(k => (k.startsWith('--') ? k : `--sf-${k}`))
  ])
}

export function verifyV2Apps(root = REPO_ROOT) {
  const absRoot = resolve(root)
  const specs = [
    {
      id: 'pomodoro-v2',
      styleId: 'pixel-art',
      lockPath: 'examples-v2/pomodoro-v2/style-lock.json',
      appCssPath: 'examples-v2/pomodoro-v2/src/app.css',
      standalonePath: 'dist-v2/pomodoro-v2-standalone.html',
      expectEmbeddedFont: true
    },
    {
      id: 'reading-v2',
      styleId: 'night-handheld',
      lockPath: 'examples-v2/reading-v2/style-lock.json',
      appCssPath: 'examples-v2/reading-v2/src/app.css',
      standalonePath: 'dist-v2/reading-v2-standalone.html',
      expectEmbeddedFont: false
    }
  ]

  const problems = []
  const apps = []

  for (const spec of specs) {
    const absLock = join(absRoot, spec.lockPath)
    const verify = verifyConsumer({
      lock: absLock,
      packageJson: join(absRoot, 'package.json'),
      checkDeps: true
    })
    if (!verify.ok) {
      problems.push(`[${spec.id}:sync-verify] ${verify.errors.join('; ')}`)
    }

    const lockRaw = readFileSync(absLock, 'utf8')
    const lockDoc = JSON.parse(lockRaw)
    let leakedAbsolutePaths = false
    if (lockRaw.includes(absRoot) || isAbsolute(lockDoc.targetDir || '') || isAbsolute(lockDoc.noticesFile || '')) {
      leakedAbsolutePaths = true
      problems.push(`[${spec.id}:lock] absolute path leaked into ${spec.lockPath}`)
    }

    const knownVars = loadStyleKnownVars(absRoot, spec.styleId)
    const cssAudit = auditCssFile({
      cssPath: spec.appCssPath,
      cssContent: readFileSync(join(absRoot, spec.appCssPath), 'utf8'),
      knownVars,
      isCore: false,
      enforceScope: true
    })
    if (cssAudit.coverage < 0.95) {
      problems.push(`[${spec.id}:css] token coverage ${cssAudit.coverage} < 0.95`)
    }
    for (const p of cssAudit.problems) {
      problems.push(`[${spec.id}:css] ${p}`)
    }

    const absStandalone = join(absRoot, spec.standalonePath)
    let standalone = { exists: false, ok: false, bytes: 0, sha256: null, problems: [] }
    if (!existsSync(absStandalone)) {
      problems.push(`[${spec.id}:standalone] missing ${spec.standalonePath}`)
    } else {
      const buf = readFileSync(absStandalone)
      const htmlCheck = verifyStandaloneAppHtml(buf.toString('utf8'), {
        expectEmbeddedFont: spec.expectEmbeddedFont
      })
      standalone = {
        exists: true,
        ok: htmlCheck.ok,
        bytes: buf.length,
        sha256: createHash('sha256').update(buf).digest('hex'),
        problems: htmlCheck.problems
      }
      for (const p of htmlCheck.problems) {
        problems.push(`[${spec.id}:standalone] ${p}`)
      }
    }

    apps.push({
      id: spec.id,
      styleId: spec.styleId,
      lockVerify: {
        ok: verify.ok,
        checkedFiles: verify.checkedFiles,
        tamperedFiles: verify.tamperedFiles,
        missingFiles: verify.missingFiles,
        missingLicenses: verify.missingLicenses,
        missingDependencies: verify.missingDependencies,
        leakedAbsolutePaths
      },
      cssAudit: {
        file: cssAudit.file,
        eligibleDeclarations: cssAudit.eligibleDeclarations,
        tokenizedDeclarations: cssAudit.tokenizedDeclarations,
        coverage: cssAudit.coverage,
        exemptionsCount: cssAudit.exemptionsCount,
        problems: cssAudit.problems
      },
      standalone
    })
  }

  return {
    ok: problems.length === 0,
    apps,
    problems
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const report = verifyV2Apps()
    console.log(JSON.stringify(report, null, 2))
    if (!report.ok) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
