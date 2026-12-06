#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { auditStyleContrast } from './lib/contrast.mjs'
import { auditAnatomyHooks, auditBusinessIsolation, auditCssFile } from './lib/css-audit.mjs'
import { sha256File } from './lib/hash.mjs'
import { auditAssetLifecycle } from './lib/lifecycle.mjs'
import { defaultRegistryPath, discoverStyles, ensureWithin, listFilesRecursive, toPosix } from './lib/paths.mjs'
import { loadContracts, validateComponentMeta, validateRegistry, validateStyleTokens } from './lib/schema.mjs'

function parseArgs(argv) {
  const opts = {
    root: '.',
    registryPath: null,
    reportPath: 'reports/v2-factory-audit.json',
    writeReport: true
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--root' && argv[i + 1]) opts.root = argv[++i]
    else if (arg === '--registry' && argv[i + 1]) opts.registryPath = argv[++i]
    else if (arg === '--report' && argv[i + 1]) opts.reportPath = argv[++i]
    else if (arg === '--no-write-report') opts.writeReport = false
    else throw new Error(`Unknown argument: ${arg}`)
  }
  return opts
}

export function auditFactory({
  root = '.',
  registryPath = null,
  reportPath = 'reports/v2-factory-audit.json',
  writeReport = true
} = {}) {
  const absRoot = resolve(root)
  const { tokenSchema, anatomySchema, registrySchema } = loadContracts(absRoot)
  const problems = []

  // 1. Contract sanity check
  const requiredL1Keys = Object.keys(tokenSchema.requiredL1 || {})
  if (requiredL1Keys.length !== 75) {
    problems.push(`token-schema.json must define exactly 75 required L1 tokens, found ${requiredL1Keys.length}`)
  }

  // 2. Registry schema & file hash audit
  const resolvedRelRegistry = registryPath || defaultRegistryPath(absRoot)
  const absRegistry = ensureWithin(absRoot, resolvedRelRegistry)
  let registry = null
  let checkedRegistryHashes = 0

  if (!existsSync(absRegistry)) {
    problems.push(`Missing V2 registry file: ${resolvedRelRegistry}`)
  } else {
    registry = JSON.parse(readFileSync(absRegistry, 'utf8'))
    const regCheck = validateRegistry(registry, registrySchema)
    if (!regCheck.ok) {
      for (const err of regCheck.errors) problems.push(`[registry] ${err}`)
    }
    const verifyFileList = (files, ctx) => {
      for (const f of files || []) {
        const abs = ensureWithin(absRoot, f.path)
        if (!existsSync(abs)) {
          problems.push(`[registry:${ctx}] missing file ${f.path}`)
          continue
        }
        const actual = sha256File(abs)
        checkedRegistryHashes++
        if (actual !== f.sha256) {
          problems.push(`[registry:${ctx}] sha256 mismatch for ${f.path}`)
        }
      }
    }
    verifyFileList(registry.core?.styles, 'core.styles')
    for (const layer of ['components', 'blocks']) {
      for (const item of registry.core?.[layer] || []) {
        verifyFileList(item.files, `core.${layer}.${item.id}`)
      }
    }
    for (const style of registry.styles || []) {
      verifyFileList(style.files, `styles.${style.id}`)
      for (const ext of style.extensions || []) {
        verifyFileList(ext.files, `styles.${style.id}.extensions.${ext.id}`)
      }
      for (const asset of style.assets || []) {
        const absAsset = ensureWithin(absRoot, asset.path)
        if (!existsSync(absAsset)) {
          problems.push(`[registry:asset] missing ${asset.path}`)
        } else if (sha256File(absAsset) !== asset.sha256) {
          problems.push(`[registry:asset] sha256 mismatch for ${asset.path}`)
        } else {
          checkedRegistryHashes++
        }
        for (const lic of asset.licenses || []) {
          if (!existsSync(ensureWithin(absRoot, lic))) {
            problems.push(`[registry:asset] missing license file ${lic}`)
          }
        }
      }
    }
  }

  // 3. All-styles L1 token & WCAG contrast audit
  const discoveredStyles = discoverStyles(absRoot)
  if (discoveredStyles.length === 0) {
    problems.push('No V2 style packs discovered under styles/')
  }

  const styleReports = []
  const styleVarSets = new Map()
  const canonicalL1Vars = new Set(requiredL1Keys.map(k => `--sf-${k}`))

  for (const style of discoveredStyles) {
    const styleMeta = JSON.parse(readFileSync(style.styleFile, 'utf8'))
    const tokenDoc = JSON.parse(readFileSync(style.tokensFile, 'utf8'))
    const tokenValidation = validateStyleTokens(tokenDoc, tokenSchema, styleMeta)
    if (!tokenValidation.ok) {
      for (const err of tokenValidation.errors) {
        problems.push(`[tokens:${style.id}] ${err}`)
      }
    }

    const contrastPairs = [
      ...(tokenSchema.defaultContrastPairs || []),
      ...(styleMeta.extraContrastPairs || [])
    ]
    const contrastAudit = auditStyleContrast(tokenDoc.tokens || {}, tokenDoc.businessThemes || {}, contrastPairs)
    for (const fail of contrastAudit.failures) {
      problems.push(
        `[contrast:${style.id}:${fail.theme}] ${fail.id} (${fail.foreground} on ${fail.background}) ratio ${fail.ratio} < ${fail.minRatio}`
      )
    }

    const knownVars = new Set([
      ...Object.keys(tokenDoc.tokens || {}).map(k => `--sf-${k}`),
      ...Object.values(tokenDoc.businessThemes || {}).flatMap(m => Object.keys(m || {}).map(k => `--sf-${k}`)),
      ...Object.keys(styleMeta.legacyAliases || {}).map(k => (k.startsWith('--') ? k : `--sf-${k}`))
    ])
    styleVarSets.set(style.id, knownVars)

    const lifecycleCheck = auditAssetLifecycle(styleMeta, absRoot)
    if (!lifecycleCheck.ok) {
      for (const p of lifecycleCheck.problems) problems.push(`[lifecycle:${style.id}] ${p}`)
    }

    styleReports.push({
      id: style.id,
      version: styleMeta.version,
      status: styleMeta.status,
      l1Count: tokenValidation.l1Count,
      l2Count: tokenValidation.l2Count,
      l3Count: tokenValidation.l3Count,
      totalTokens: tokenValidation.totalTokens,
      businessThemes: Object.keys(tokenDoc.businessThemes || {}),
      tokensValid: tokenValidation.ok,
      contrastPassed: contrastAudit.passed,
      contrasts: contrastAudit.results
    })
  }

  // 4. PostCSS token coverage & scope audit
  const cssResults = []
  const coreCssTargets = [
    ...listFilesRecursive(join(absRoot, 'core', 'styles'), f => f.endsWith('.css')),
    ...listFilesRecursive(join(absRoot, 'core', 'components'), f => f.endsWith('.css')),
    ...listFilesRecursive(join(absRoot, 'core', 'blocks'), f => f.endsWith('.css'))
  ]

  for (const absCss of coreCssTargets) {
    const relCss = toPosix(relative(absRoot, absCss))
    const res = auditCssFile({
      cssPath: relCss,
      cssContent: readFileSync(absCss, 'utf8'),
      knownVars: canonicalL1Vars,
      isCore: true,
      enforceScope: true
    })
    cssResults.push(res)
    for (const p of res.problems) problems.push(`[css:core] ${p}`)
  }

  for (const style of discoveredStyles) {
    const knownVars = styleVarSets.get(style.id) || canonicalL1Vars
    const styleCssTargets = []
    if (style.skinCssFile) styleCssTargets.push(style.skinCssFile)
    const extDirs = style.extensionsDirs || (style.extensionsDir ? [style.extensionsDir] : [])
    for (const extDir of extDirs) {
      styleCssTargets.push(...listFilesRecursive(extDir, f => f.endsWith('.css')))
    }
    for (const absCss of styleCssTargets) {
      const relCss = toPosix(relative(absRoot, absCss))
      const res = auditCssFile({
        cssPath: relCss,
        cssContent: readFileSync(absCss, 'utf8'),
        knownVars,
        isCore: false,
        enforceScope: true
      })
      cssResults.push(res)
      for (const p of res.problems) problems.push(`[css:${style.id}] ${p}`)
    }
  }

  const totalEligible = cssResults.reduce((acc, r) => acc + r.eligibleDeclarations, 0)
  const totalTokenized = cssResults.reduce((acc, r) => acc + r.tokenizedDeclarations, 0)
  const overallCoverage = totalEligible > 0 ? Number((totalTokenized / totalEligible).toFixed(4)) : 1

  // 5. Business isolation static scan
  const codeTargets = [
    ...listFilesRecursive(join(absRoot, 'core'), f => /\.(vue|ts|js|mjs)$/.test(f) && !f.endsWith('.spec.ts')),
    ...discoveredStyles.flatMap(s => {
      const extDirs = s.extensionsDirs || (s.extensionsDir ? [s.extensionsDir] : [])
      return extDirs.flatMap(extDir =>
        listFilesRecursive(extDir, f => /\.(vue|ts|js|mjs)$/.test(f) && !f.endsWith('.spec.ts'))
      )
    })
  ]

  const isolationViolations = []
  for (const absFile of codeTargets) {
    const relFile = toPosix(relative(absRoot, absFile))
    const violations = auditBusinessIsolation({
      filePath: relFile,
      content: readFileSync(absFile, 'utf8')
    })
    for (const v of violations) {
      isolationViolations.push(v)
      problems.push(`[isolation] ${v.message}`)
    }
  }

  // 6. Anatomy & lifecycle audit for all components / blocks / extensions
  const metaFiles = [
    ...listFilesRecursive(join(absRoot, 'core', 'components'), f => f.endsWith('/meta.json') || f.endsWith('\\meta.json')),
    ...listFilesRecursive(join(absRoot, 'core', 'blocks'), f => f.endsWith('/meta.json') || f.endsWith('\\meta.json')),
    ...discoveredStyles.flatMap(s => {
      const extDirs = s.extensionsDirs || (s.extensionsDir ? [s.extensionsDir] : [])
      return extDirs.flatMap(extDir =>
        listFilesRecursive(extDir, f => f.endsWith('/meta.json') || f.endsWith('\\meta.json'))
      )
    })
  ]

  const anatomyChecks = []
  for (const absMeta of metaFiles) {
    const meta = JSON.parse(readFileSync(absMeta, 'utf8'))
    const metaCheck = validateComponentMeta(meta, anatomySchema)
    if (!metaCheck.ok) {
      for (const e of metaCheck.errors) problems.push(`[meta:${meta.id}] ${e}`)
    }
    const lifecycleCheck = auditAssetLifecycle(meta, absRoot)
    if (!lifecycleCheck.ok) {
      for (const p of lifecycleCheck.problems) problems.push(`[lifecycle:${meta.id}] ${p}`)
    }
    const vueFile = join(dirname(absMeta), `${meta.id}.vue`)
    let hookProblems = []
    if (existsSync(vueFile)) {
      hookProblems = auditAnatomyHooks({
        filePath: toPosix(relative(absRoot, vueFile)),
        meta,
        vueContent: readFileSync(vueFile, 'utf8')
      })
      for (const p of hookProblems) problems.push(`[anatomy:${meta.id}] ${p}`)
    } else {
      problems.push(`[anatomy:${meta.id}] missing ${meta.id}.vue`)
    }
    anatomyChecks.push({
      id: meta.id,
      layer: meta.layer,
      status: meta.status,
      metaValid: metaCheck.ok,
      lifecycleValid: lifecycleCheck.ok,
      hooksValid: hookProblems.length === 0
    })
  }

  const report = {
    schemaVersion: 2,
    ok: problems.length === 0,
    registry: resolvedRelRegistry,
    summary: {
      requiredL1Tokens: requiredL1Keys.length,
      stylesAudited: styleReports.length,
      cssFilesAudited: cssResults.length,
      eligibleCssDeclarations: totalEligible,
      tokenizedCssDeclarations: totalTokenized,
      cssTokenCoverage: overallCoverage,
      codeFilesScannedForIsolation: codeTargets.length,
      isolationViolations: isolationViolations.length,
      componentsAudited: anatomyChecks.length,
      registryHashesVerified: checkedRegistryHashes,
      problemCount: problems.length
    },
    styles: styleReports,
    cssAudit: cssResults,
    businessIsolation: {
      filesScanned: codeTargets.length,
      violations: isolationViolations
    },
    anatomyAudit: anatomyChecks,
    problems,
    notVerified: [
      'real browser rendering and visual appearance',
      'desktop 1280 and mobile 390 responsive layout checks',
      'real-device touch ergonomics and native font loading',
      'keyboard focus trap and screen-reader behavior in live browsers',
      'human visual acceptance (automated audit never promotes assets to Verified or Stable)'
    ]
  }

  if (writeReport) {
    const absReport = ensureWithin(absRoot, reportPath)
    mkdirSync(dirname(absReport), { recursive: true })
    writeFileSync(absReport, JSON.stringify(report, null, 2) + '\n', 'utf8')
  }

  return report
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opts = parseArgs(process.argv.slice(2))
    const report = auditFactory(opts)
    console.log(JSON.stringify({
      ok: report.ok,
      report: opts.writeReport ? opts.reportPath : null,
      summary: report.summary,
      problems: report.problems,
      notVerified: report.notVerified
    }, null, 2))
    if (!report.ok) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
