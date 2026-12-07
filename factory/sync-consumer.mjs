#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { sha256File } from './lib/hash.mjs'
import { defaultRegistryPath, ensureWithin, toPosix } from './lib/paths.mjs'

function parseCsv(value) {
  if (!value) return []
  return value.split(',').map(s => s.trim()).filter(Boolean)
}

function parseCliArgs(argv) {
  const [command, ...rest] = argv
  if (!command || !['init', 'add', 'diff', 'update', 'verify'].includes(command)) {
    throw new Error('Usage: node factory/sync-consumer.mjs <init|add|diff|update|verify> [options]')
  }
  const opts = {
    command,
    source: null,
    registry: null,
    target: null,
    lock: null,
    style: null,
    components: [],
    extensions: [],
    accent: null,
    withFonts: true,
    requireStable: false,
    only: [],
    packageJson: null,
    json: false
  }
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]
    if (arg === '--source' && rest[i + 1]) opts.source = rest[++i]
    else if (arg === '--registry' && rest[i + 1]) opts.registry = rest[++i]
    else if (arg === '--target' && rest[i + 1]) opts.target = rest[++i]
    else if (arg === '--lock' && rest[i + 1]) opts.lock = rest[++i]
    else if (arg === '--style' && rest[i + 1]) opts.style = rest[++i]
    else if (arg === '--components' && rest[i + 1]) opts.components = parseCsv(rest[++i])
    else if (arg === '--extensions' && rest[i + 1]) opts.extensions = parseCsv(rest[++i])
    else if (arg === '--accent' && rest[i + 1]) opts.accent = rest[++i]
    else if (arg === '--with-fonts') opts.withFonts = true
    else if (arg === '--no-fonts') opts.withFonts = false
    else if (arg === '--require-stable') opts.requireStable = true
    else if (arg === '--only' && rest[i + 1]) opts.only = parseCsv(rest[++i])
    else if (arg === '--package-json' && rest[i + 1]) opts.packageJson = rest[++i]
    else if (arg === '--json') opts.json = true
    else throw new Error(`Unknown option: ${arg}`)
  }
  return opts
}

function getSourceGitInfo(absSource) {
  let commit = 'unknown'
  let tag = null
  try {
    commit = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: absSource,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim() || 'unknown'
  } catch {
    commit = 'unknown'
  }
  try {
    const foundTag = execFileSync('git', ['describe', '--tags', '--exact-match'], {
      cwd: absSource,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
    if (foundTag) tag = foundTag
  } catch {
    tag = null
  }
  return { commit, tag }
}

function loadSourceRegistry(sourceDir, registryRel = null) {
  if (!sourceDir) throw new Error('--source <factory-dir> is required')
  const absSource = resolve(sourceDir)
  const relReg = registryRel || defaultRegistryPath(absSource)
  const absRegistry = ensureWithin(absSource, relReg)
  if (!existsSync(absRegistry)) {
    throw new Error(`Registry file not found in source: ${relReg}`)
  }
  const registry = JSON.parse(readFileSync(absRegistry, 'utf8'))
  if (registry.schemaVersion !== 2) {
    throw new Error(`Expected V2 registry (schemaVersion: 2), got ${registry.schemaVersion}`)
  }
  return {
    absSource,
    relReg,
    absRegistry,
    registry,
    registrySha256: sha256File(absRegistry)
  }
}

function expandComponents(requestedIds, registry) {
  const catalog = new Map()
  for (const item of [...(registry.core?.components || []), ...(registry.core?.blocks || [])]) {
    catalog.set(item.id, item)
  }
  const resolved = new Map()
  const visiting = new Set()

  const visit = id => {
    if (resolved.has(id)) return
    if (visiting.has(id)) throw new Error(`Circular internalDeps detected involving ${id}`)
    const item = catalog.get(id)
    if (!item) throw new Error(`Unknown core component/block: ${id}`)
    visiting.add(id)
    for (const dep of item.internalDeps || []) {
      visit(dep)
    }
    visiting.delete(id)
    resolved.set(id, item)
  }

  for (const id of requestedIds) visit(id)
  return [...resolved.values()].sort((a, b) => a.id.localeCompare(b.id))
}

function resolveExtensions(requestedIds, stylePack) {
  const catalog = new Map((stylePack.extensions || []).map(ext => [ext.id, ext]))
  const list = []
  for (const id of requestedIds) {
    const ext = catalog.get(id)
    if (!ext) throw new Error(`Unknown extension "${id}" for style "${stylePack.id}"`)
    list.push(ext)
  }
  return list.sort((a, b) => a.id.localeCompare(b.id))
}

function assertStablePolicy(requireStable, { stylePack, components, extensions, assets }) {
  if (!requireStable) return
  const nonStable = []
  if (stylePack.status !== 'Stable') nonStable.push(`style:${stylePack.id} (${stylePack.status})`)
  for (const c of components) {
    if (c.status !== 'Stable') nonStable.push(`component:${c.id} (${c.status})`)
  }
  for (const e of extensions) {
    if (e.status !== 'Stable') nonStable.push(`extension:${e.id} (${e.status})`)
  }
  for (const a of assets) {
    if (a.status !== 'Stable') nonStable.push(`asset:${a.id} (${a.status})`)
  }
  if (nonStable.length > 0) {
    throw new Error(`--require-stable rejected non-Stable assets: ${nonStable.join(', ')}`)
  }
}

function collectSyncPlan({ absSource, registry, stylePack, components, extensions, withFonts }) {
  const fileMap = new Map()
  const addSourceFile = (sourcePath, expectedSha256, role) => {
    const absSrc = ensureWithin(absSource, sourcePath)
    if (!existsSync(absSrc)) {
      throw new Error(`Source file missing in factory: ${sourcePath}`)
    }
    const actualSha = sha256File(absSrc)
    if (expectedSha256 && actualSha !== expectedSha256) {
      throw new Error(`Source file integrity mismatch for ${sourcePath}: registry ${expectedSha256} vs disk ${actualSha}`)
    }
    fileMap.set(sourcePath, { sourcePath, absSrc, sha256: actualSha, role })
  }

  // 1. Core styles
  for (const f of registry.core?.styles || []) {
    addSourceFile(f.path, f.sha256, f.role || 'core-style')
  }

  // 2. Style files (tokens.css, skin.css, optional fonts.css)
  for (const f of stylePack.files || []) {
    if (f.role === 'fonts' && !withFonts) continue
    addSourceFile(f.path, f.sha256, f.role || 'style')
  }

  // 3. Components & blocks
  for (const comp of components) {
    for (const f of comp.files || []) {
      addSourceFile(f.path, f.sha256, f.role || 'component')
    }
  }

  // 4. Extensions
  for (const ext of extensions) {
    for (const f of ext.files || []) {
      addSourceFile(f.path, f.sha256, f.role || 'extension')
    }
  }

  // 5. Assets & upstream licenses
  const syncedAssets = withFonts ? (stylePack.assets || []) : []
  for (const asset of syncedAssets) {
    addSourceFile(asset.path, asset.sha256, 'asset')
    for (const lic of asset.licenses || []) {
      addSourceFile(lic, null, 'license')
    }
  }

  // 6. Required npm dependencies
  const requiredNpmDeps = {}
  if (registry.runtimeContract?.vue) {
    requiredNpmDeps.vue = registry.runtimeContract.vue
  }
  const usesReka = [...components, ...extensions].some(item => item.engine === 'reka-ui' || item.npmDeps?.['reka-ui'])
  if (usesReka && registry.runtimeContract?.['reka-ui']) {
    requiredNpmDeps['reka-ui'] = registry.runtimeContract['reka-ui']
  }
  for (const item of [...components, ...extensions]) {
    for (const [dep, range] of Object.entries(item.npmDeps || {})) {
      if (!requiredNpmDeps[dep]) requiredNpmDeps[dep] = range
    }
  }

  return {
    files: [...fileMap.values()].sort((a, b) => a.sourcePath.localeCompare(b.sourcePath)),
    syncedAssets,
    requiredNpmDeps
  }
}

function buildNoticesText({ absSource, requiredNpmDeps, syncedAssets }) {
  const sections = [
    'THIRD PARTY NOTICES (Synced by Frontend Style Factory V2)',
    '=========================================================',
    ''
  ]

  const upstreamNoticesPath = join(absSource, 'THIRD_PARTY_NOTICES.md')
  if (existsSync(upstreamNoticesPath)) {
    const raw = readFileSync(upstreamNoticesPath, 'utf8')
    const vueMatch = raw.match(/## Vue runtime[\s\S]*?(?=\n## |$)/)
    if (vueMatch) {
      sections.push(vueMatch[0].trim(), '')
    }
    if (requiredNpmDeps['reka-ui']) {
      const rekaMatch = raw.match(/## Reka UI[\s\S]*?(?=\n## |$)/)
      if (rekaMatch) {
        sections.push(rekaMatch[0].trim(), '')
      }
    }
  } else {
    sections.push('Vue runtime: MIT License', '')
    if (requiredNpmDeps['reka-ui']) {
      sections.push('reka-ui: MIT License (https://github.com/unovue/reka-ui)', '')
    }
  }

  for (const asset of syncedAssets) {
    sections.push(`## Asset: ${asset.id} (${asset.license})`, '')
    for (const licPath of asset.licenses || []) {
      const absLic = ensureWithin(absSource, licPath)
      if (existsSync(absLic)) {
        sections.push(`--- ${licPath} ---`, readFileSync(absLic, 'utf8').trim(), '')
      }
    }
  }

  return sections.join('\n').trimEnd() + '\n'
}

function buildStyleCssEntry(files) {
  const orderedRoles = ['core-style', 'tokens', 'fonts', 'style', 'skin']
  const cssImports = []
  for (const role of orderedRoles) {
    for (const f of files) {
      if (f.role === role && f.sourcePath.endsWith('.css') && !cssImports.includes(f.sourcePath)) {
        cssImports.push(f.sourcePath)
      }
    }
  }
  for (const f of files) {
    if (f.sourcePath.endsWith('.css') && !cssImports.includes(f.sourcePath)) {
      cssImports.push(f.sourcePath)
    }
  }
  const lines = [
    '/* Generated by factory/sync-consumer.mjs. Do not edit manually. */',
    ...cssImports.map(p => `@import "./${p}";`),
    ''
  ]
  return lines.join('\n')
}

function buildIndexTsEntry({ stylePack, accent, components, extensions }) {
  const lines = [
    '/* Generated by factory/sync-consumer.mjs. Do not edit manually. */',
    `export const STYLE_ID = ${JSON.stringify(stylePack.id)} as const`,
    `export const THEME_CLASS = ${JSON.stringify(stylePack.themeClass)} as const`,
    accent
      ? `export const BUSINESS_THEME = ${JSON.stringify(accent)} as const`
      : 'export const BUSINESS_THEME = null'
  ]
  const allExports = [...components, ...extensions]
  if (allExports.length > 0) {
    lines.push('')
    for (const item of allExports) {
      const vueFile = (item.files || []).find(f => f.path.endsWith('.vue'))
      if (vueFile) {
        lines.push(`export { default as ${item.id} } from './${vueFile.path}'`)
      }
    }
  }
  lines.push('')
  return lines.join('\n')
}

function writeSyncedTree({
  absSource,
  absTarget,
  absLock,
  registry,
  registrySha256,
  stylePack,
  accent,
  components,
  extensions,
  withFonts,
  requireStable
}) {
  const plan = collectSyncPlan({ absSource, registry, stylePack, components, extensions, withFonts })
  const lockDir = dirname(absLock)
  mkdirSync(absTarget, { recursive: true })
  mkdirSync(lockDir, { recursive: true })

  const relFromLock = absPath => {
    const rel = toPosix(relative(lockDir, absPath))
    if (isAbsolute(rel)) {
      throw new Error(`Refusing to write absolute path to style-lock.json: ${rel}`)
    }
    return rel
  }

  const lockedFiles = []
  for (const file of plan.files) {
    const absDest = ensureWithin(absTarget, file.sourcePath)
    mkdirSync(dirname(absDest), { recursive: true })
    copyFileSync(file.absSrc, absDest)
    lockedFiles.push({
      sourcePath: file.sourcePath,
      localPath: relFromLock(absDest),
      role: file.role,
      sha256: sha256File(absDest)
    })
  }

  // Write generated aggregator files
  const styleCssPath = join(absTarget, 'style.css')
  writeFileSync(styleCssPath, buildStyleCssEntry(plan.files), 'utf8')

  const indexTsPath = join(absTarget, 'index.ts')
  writeFileSync(indexTsPath, buildIndexTsEntry({ stylePack, accent, components, extensions }), 'utf8')

  const noticesPath = join(absTarget, 'THIRD_PARTY_NOTICES.txt')
  writeFileSync(noticesPath, buildNoticesText({
    absSource,
    requiredNpmDeps: plan.requiredNpmDeps,
    syncedAssets: plan.syncedAssets
  }), 'utf8')

  const generatedFiles = [indexTsPath, styleCssPath, noticesPath].map(absGen => ({
    localPath: relFromLock(absGen),
    sha256: sha256File(absGen)
  }))

  const { commit, tag } = getSourceGitInfo(absSource)
  const sourceBlock = {
    factoryVersion: registry.factoryVersion,
    commit,
    ...(tag ? { tag } : {}),
    registrySha256,
    requireStable: Boolean(requireStable)
  }

  const lockDoc = {
    schemaVersion: 2,
    syncedAt: new Date().toISOString(),
    source: sourceBlock,
    targetDir: relFromLock(absTarget),
    withFonts: Boolean(withFonts),
    style: {
      id: stylePack.id,
      version: stylePack.version,
      status: stylePack.status,
      themeClass: stylePack.themeClass,
      businessTheme: accent ?? null
    },
    requiredNpmDeps: plan.requiredNpmDeps,
    components: components.map(c => ({
      id: c.id,
      version: c.version,
      status: c.status,
      engine: c.engine
    })),
    extensions: extensions.map(e => ({
      id: e.id,
      version: e.version,
      status: e.status,
      engine: e.engine
    })),
    assets: plan.syncedAssets.map(a => ({
      id: a.id,
      license: a.license,
      licenses: (a.licenses || []).map(l => relFromLock(ensureWithin(absTarget, l))),
      sha256: a.sha256
    })),
    files: lockedFiles,
    generatedFiles,
    noticesFile: relFromLock(noticesPath)
  }

  writeFileSync(absLock, JSON.stringify(lockDoc, null, 2) + '\n', 'utf8')
  return lockDoc
}

function findNearestPackageJson(startDir) {
  let current = resolve(startDir)
  while (true) {
    const candidate = join(current, 'package.json')
    if (existsSync(candidate)) return candidate
    const parent = dirname(current)
    if (parent === current) return null
    current = parent
  }
}

export function verifyConsumer({ lock, packageJson = null, checkDeps = true } = {}) {
  if (!lock) throw new Error('--lock <style-lock.json> is required')
  const absLock = resolve(lock)
  const lockDir = dirname(absLock)

  const report = {
    ok: false,
    lockFile: toPosix(absLock),
    packageJson: null,
    checkedFiles: 0,
    tamperedFiles: [],
    missingFiles: [],
    missingLicenses: [],
    missingDependencies: [],
    errors: []
  }

  if (!existsSync(absLock)) {
    report.errors.push(`Lockfile does not exist: ${lock}`)
    return report
  }

  const lockDoc = JSON.parse(readFileSync(absLock, 'utf8'))
  if (lockDoc.schemaVersion !== 2) {
    report.errors.push(`Unsupported style-lock.json schemaVersion: ${lockDoc.schemaVersion}`)
    return report
  }

  // Ensure no absolute paths leaked into lockfile
  if (isAbsolute(lockDoc.targetDir || '')) {
    report.errors.push(`Lockfile targetDir must be a relative path, got: ${lockDoc.targetDir}`)
  }
  const absTarget = resolve(lockDir, lockDoc.targetDir)

  const checkEntry = entry => {
    if (isAbsolute(entry.localPath)) {
      report.errors.push(`Lockfile localPath must be relative: ${entry.localPath}`)
      return
    }
    const absFile = resolve(lockDir, entry.localPath)
    // Verify file stays within targetDir
    try {
      ensureWithin(absTarget, relative(absTarget, absFile))
    } catch {
      report.errors.push(`Lockfile entry escapes targetDir: ${entry.localPath}`)
      return
    }
    report.checkedFiles++
    if (!existsSync(absFile)) {
      report.missingFiles.push(entry.localPath)
      report.errors.push(`Missing synced file: ${entry.localPath}`)
      return
    }
    const actualSha = sha256File(absFile)
    if (actualSha !== entry.sha256) {
      report.tamperedFiles.push(entry.localPath)
      report.errors.push(`Tampered readonly file: ${entry.localPath}`)
    }
  }

  for (const entry of lockDoc.files || []) checkEntry(entry)
  for (const entry of lockDoc.generatedFiles || []) checkEntry(entry)

  // Check notices file and asset licenses
  if (!lockDoc.noticesFile || !existsSync(resolve(lockDir, lockDoc.noticesFile))) {
    const missing = lockDoc.noticesFile || 'THIRD_PARTY_NOTICES.txt'
    report.missingLicenses.push(missing)
    report.errors.push(`Missing notices file: ${missing}`)
  }
  for (const asset of lockDoc.assets || []) {
    for (const lic of asset.licenses || []) {
      if (!existsSync(resolve(lockDir, lic))) {
        report.missingLicenses.push(lic)
        report.errors.push(`Missing license file for asset "${asset.id}": ${lic}`)
      }
    }
  }

  // Check npm dependencies against package.json
  if (checkDeps) {
    const requiredDeps = lockDoc.requiredNpmDeps || {}
    const depNames = Object.keys(requiredDeps)
    let absPkg = null
    if (packageJson) {
      absPkg = resolve(packageJson)
      report.packageJson = toPosix(absPkg)
      if (!existsSync(absPkg)) {
        report.errors.push(`Specified package.json not found: ${packageJson}`)
        for (const dep of depNames) report.missingDependencies.push(dep)
      }
    } else {
      absPkg = findNearestPackageJson(lockDir)
      if (absPkg) {
        report.packageJson = toPosix(absPkg)
      } else if (depNames.length > 0) {
        report.errors.push(`No package.json found searching upward from ${lockDir}`)
        for (const dep of depNames) report.missingDependencies.push(dep)
      }
    }

    if (absPkg && existsSync(absPkg)) {
      const pkg = JSON.parse(readFileSync(absPkg, 'utf8'))
      const declared = {
        ...(pkg.dependencies || {}),
        ...(pkg.devDependencies || {}),
        ...(pkg.peerDependencies || {})
      }
      for (const [dep, range] of Object.entries(requiredDeps)) {
        if (!declared[dep]) {
          report.missingDependencies.push(dep)
          report.errors.push(`Missing required npm dependency "${dep}" (${range}) in ${report.packageJson}`)
        }
      }
    }
  }

  report.ok =
    report.tamperedFiles.length === 0 &&
    report.missingFiles.length === 0 &&
    report.missingLicenses.length === 0 &&
    report.missingDependencies.length === 0 &&
    report.errors.length === 0

  return report
}

export function initConsumer({
  source,
  registry: registryRel = null,
  target,
  lock = null,
  style,
  components: componentIds = [],
  extensions: extensionIds = [],
  accent = null,
  withFonts = true,
  requireStable = false
} = {}) {
  if (!target) throw new Error('--target <dir> is required for init')
  if (!style) throw new Error('--style <id> is required for init')

  const { absSource, registry, registrySha256 } = loadSourceRegistry(source, registryRel)
  const stylePack = (registry.styles || []).find(s => s.id === style)
  if (!stylePack) throw new Error(`Style "${style}" not found in registry`)
  if (accent && !(stylePack.businessThemes || []).includes(accent)) {
    throw new Error(`Accent "${accent}" is not declared in style "${style}" businessThemes`)
  }

  const components = expandComponents(componentIds, registry)
  const extensions = resolveExtensions(extensionIds, stylePack)
  const assets = withFonts ? (stylePack.assets || []) : []
  assertStablePolicy(requireStable, { stylePack, components, extensions, assets })

  const absTarget = resolve(target)
  const absLock = lock ? resolve(lock) : join(dirname(absTarget), 'style-lock.json')

  const lockDoc = writeSyncedTree({
    absSource,
    absTarget,
    absLock,
    registry,
    registrySha256,
    stylePack,
    accent,
    components,
    extensions,
    withFonts,
    requireStable
  })

  return {
    ok: true,
    command: 'init',
    lockFile: toPosix(absLock),
    targetDir: lockDoc.targetDir,
    style: lockDoc.style.id,
    components: lockDoc.components.map(c => c.id),
    extensions: lockDoc.extensions.map(e => e.id),
    requiredNpmDeps: lockDoc.requiredNpmDeps,
    syncedFiles: lockDoc.files.length,
    lock: lockDoc
  }
}

function assertLocalIntegrityBeforeMutate(absLock) {
  const check = verifyConsumer({ lock: absLock, checkDeps: false })
  if (!check.ok) {
    const details = [
      ...check.tamperedFiles.map(f => `tampered: ${f}`),
      ...check.missingFiles.map(f => `missing: ${f}`),
      ...check.missingLicenses.map(f => `missing license: ${f}`)
    ]
    const err = new Error(`Refusing to modify consumer vendor zone due to local tamper/integrity errors:\n- ${details.join('\n- ')}`)
    err.verification = check
    throw err
  }
}

export function addConsumer({
  lock,
  source,
  registry: registryRel = null,
  components: addCompIds = [],
  extensions: addExtIds = [],
  requireStable = false
} = {}) {
  if (!lock) throw new Error('--lock <style-lock.json> is required for add')
  const absLock = resolve(lock)
  assertLocalIntegrityBeforeMutate(absLock)

  const lockDoc = JSON.parse(readFileSync(absLock, 'utf8'))
  const { absSource, registry, registrySha256 } = loadSourceRegistry(source, registryRel)
  const stylePack = (registry.styles || []).find(s => s.id === lockDoc.style.id)
  if (!stylePack) throw new Error(`Style "${lockDoc.style.id}" no longer exists in source registry`)

  const mergedCompIds = [...new Set([...(lockDoc.components || []).map(c => c.id), ...addCompIds])]
  const mergedExtIds = [...new Set([...(lockDoc.extensions || []).map(e => e.id), ...addExtIds])]

  const components = expandComponents(mergedCompIds, registry)
  const extensions = resolveExtensions(mergedExtIds, stylePack)
  const withFonts = lockDoc.withFonts !== false
  const effectiveRequireStable = Boolean(requireStable || lockDoc.source?.requireStable)
  const assets = withFonts ? (stylePack.assets || []) : []
  assertStablePolicy(effectiveRequireStable, { stylePack, components, extensions, assets })

  const absTarget = resolve(dirname(absLock), lockDoc.targetDir)
  const updated = writeSyncedTree({
    absSource,
    absTarget,
    absLock,
    registry,
    registrySha256,
    stylePack,
    accent: lockDoc.style.businessTheme ?? null,
    components,
    extensions,
    withFonts,
    requireStable: effectiveRequireStable
  })

  return {
    ok: true,
    command: 'add',
    lockFile: toPosix(absLock),
    components: updated.components.map(c => c.id),
    extensions: updated.extensions.map(e => e.id),
    requiredNpmDeps: updated.requiredNpmDeps,
    syncedFiles: updated.files.length
  }
}

export function diffConsumer({ lock, source, registry: registryRel = null } = {}) {
  if (!lock) throw new Error('--lock <style-lock.json> is required for diff')
  const absLock = resolve(lock)
  const lockDoc = JSON.parse(readFileSync(absLock, 'utf8'))
  const { absSource, registry, registrySha256 } = loadSourceRegistry(source, registryRel)
  const stylePack = (registry.styles || []).find(s => s.id === lockDoc.style.id)
  if (!stylePack) throw new Error(`Style "${lockDoc.style.id}" not found in source registry`)

  const components = expandComponents((lockDoc.components || []).map(c => c.id), registry)
  const extensions = resolveExtensions((lockDoc.extensions || []).map(e => e.id), stylePack)
  const withFonts = lockDoc.withFonts !== false
  const plan = collectSyncPlan({ absSource, registry, stylePack, components, extensions, withFonts })

  const localBySource = new Map((lockDoc.files || []).map(f => [f.sourcePath, f]))
  const upstreamBySource = new Map(plan.files.map(f => [f.sourcePath, f]))

  const addedFiles = []
  const changedFiles = []
  const removedFiles = []

  for (const [sourcePath, up] of upstreamBySource.entries()) {
    const loc = localBySource.get(sourcePath)
    if (!loc) addedFiles.push(sourcePath)
    else if (loc.sha256 !== up.sha256) changedFiles.push({ sourcePath, localSha256: loc.sha256, upstreamSha256: up.sha256 })
  }
  for (const sourcePath of localBySource.keys()) {
    if (!upstreamBySource.has(sourcePath)) removedFiles.push(sourcePath)
  }

  const newNpmDeps = {}
  for (const [dep, range] of Object.entries(plan.requiredNpmDeps)) {
    if (!lockDoc.requiredNpmDeps?.[dep] || lockDoc.requiredNpmDeps[dep] !== range) {
      newNpmDeps[dep] = range
    }
  }

  const localIntegrity = verifyConsumer({ lock: absLock, checkDeps: false })

  return {
    ok: true,
    command: 'diff',
    registryChanged: lockDoc.source?.registrySha256 !== registrySha256,
    styleChange: lockDoc.style.version !== stylePack.version || lockDoc.style.status !== stylePack.status
      ? { from: `${lockDoc.style.version} (${lockDoc.style.status})`, to: `${stylePack.version} (${stylePack.status})` }
      : null,
    addedFiles,
    changedFiles,
    removedFiles,
    newNpmDeps,
    localTamperedFiles: localIntegrity.tamperedFiles,
    hasChanges: addedFiles.length > 0 || changedFiles.length > 0 || removedFiles.length > 0 || Object.keys(newNpmDeps).length > 0
  }
}

export function updateConsumer({
  lock,
  source,
  registry: registryRel = null,
  only = [],
  requireStable = false
} = {}) {
  if (!lock) throw new Error('--lock <style-lock.json> is required for update')
  const absLock = resolve(lock)
  // Mandatory tamper verification before any update
  assertLocalIntegrityBeforeMutate(absLock)

  const lockDoc = JSON.parse(readFileSync(absLock, 'utf8'))
  const { absSource, registry, registrySha256 } = loadSourceRegistry(source, registryRel)
  const stylePack = (registry.styles || []).find(s => s.id === lockDoc.style.id)
  if (!stylePack) throw new Error(`Style "${lockDoc.style.id}" not found in source registry`)

  const components = expandComponents((lockDoc.components || []).map(c => c.id), registry)
  const extensions = resolveExtensions((lockDoc.extensions || []).map(e => e.id), stylePack)
  const withFonts = lockDoc.withFonts !== false
  const effectiveRequireStable = Boolean(requireStable || lockDoc.source?.requireStable)
  const assets = withFonts ? (stylePack.assets || []) : []
  assertStablePolicy(effectiveRequireStable, { stylePack, components, extensions, assets })

  const absTarget = resolve(dirname(absLock), lockDoc.targetDir)

  if (only.length > 0) {
    // Selective update: only refresh files belonging to selected scopes, keep others untouched
    const onlySet = new Set(only)
    const plan = collectSyncPlan({ absSource, registry, stylePack, components, extensions, withFonts })
    const allowedSourcePaths = new Set()
    if (onlySet.has('style')) {
      for (const f of stylePack.files || []) allowedSourcePaths.add(f.path)
      for (const f of registry.core?.styles || []) allowedSourcePaths.add(f.path)
    }
    for (const c of components) {
      if (onlySet.has(c.id)) {
        for (const f of c.files || []) allowedSourcePaths.add(f.path)
      }
    }
    for (const e of extensions) {
      if (onlySet.has(e.id)) {
        for (const f of e.files || []) allowedSourcePaths.add(f.path)
      }
    }
    const updatedPaths = []
    for (const file of plan.files) {
      if (!allowedSourcePaths.has(file.sourcePath)) continue
      const absDest = ensureWithin(absTarget, file.sourcePath)
      mkdirSync(dirname(absDest), { recursive: true })
      copyFileSync(file.absSrc, absDest)
      const newSha = sha256File(absDest)
      const existing = lockDoc.files.find(f => f.sourcePath === file.sourcePath)
      if (existing) existing.sha256 = newSha
      else {
        lockDoc.files.push({
          sourcePath: file.sourcePath,
          localPath: toPosix(relative(dirname(absLock), absDest)),
          role: file.role,
          sha256: newSha
        })
      }
      updatedPaths.push(file.sourcePath)
    }
    const { commit, tag } = getSourceGitInfo(absSource)
    lockDoc.syncedAt = new Date().toISOString()
    lockDoc.source.factoryVersion = registry.factoryVersion
    lockDoc.source.commit = commit
    if (tag) lockDoc.source.tag = tag
    lockDoc.source.registrySha256 = registrySha256
    if (onlySet.has('style')) {
      lockDoc.style.version = stylePack.version
      lockDoc.style.status = stylePack.status
    }
    writeFileSync(absLock, JSON.stringify(lockDoc, null, 2) + '\n', 'utf8')
    return {
      ok: true,
      command: 'update',
      only,
      updatedFiles: updatedPaths.length,
      lockFile: toPosix(absLock)
    }
  }

  const updated = writeSyncedTree({
    absSource,
    absTarget,
    absLock,
    registry,
    registrySha256,
    stylePack,
    accent: lockDoc.style.businessTheme ?? null,
    components,
    extensions,
    withFonts,
    requireStable: effectiveRequireStable
  })

  return {
    ok: true,
    command: 'update',
    lockFile: toPosix(absLock),
    syncedFiles: updated.files.length,
    styleVersion: updated.style.version,
    registrySha256
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opts = parseCliArgs(process.argv.slice(2))
    let result
    if (opts.command === 'init') {
      result = initConsumer(opts)
    } else if (opts.command === 'add') {
      result = addConsumer(opts)
    } else if (opts.command === 'diff') {
      result = diffConsumer(opts)
    } else if (opts.command === 'update') {
      result = updateConsumer(opts)
    } else if (opts.command === 'verify') {
      result = verifyConsumer(opts)
      if (!result.ok) process.exitCode = 1
    }
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
