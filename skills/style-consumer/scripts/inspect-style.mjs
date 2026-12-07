import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

function sha256Of(absPath) {
  return createHash('sha256').update(readFileSync(absPath)).digest('hex')
}

function inspectV2({ root, local, json, registryPath, registry, style, requireStable }) {
  if (requireStable && (style.status !== 'Stable' || !style.productionReady)) {
    throw new Error('Style is not Stable and production-ready')
  }
  if (style.status === 'Deprecated') {
    throw new Error('Style is deprecated; select an active version')
  }

  const tokensDoc = json(style.tokens)
  if (tokensDoc.schemaVersion !== 2) {
    throw new Error(`Expected V2 tokens.json (schemaVersion: 2), got ${tokensDoc.schemaVersion}`)
  }
  if (tokensDoc.version && style.version && tokensDoc.version !== style.version) {
    throw new Error('Style and token versions disagree')
  }

  let verifiedHashes = 0
  const verifyFileRecord = (fileRecord, label) => {
    const absolutePath = local(fileRecord.path)
    const actualSha = sha256Of(absolutePath)
    if (!fileRecord.sha256 || fileRecord.sha256 !== actualSha) {
      throw new Error(`File hash mismatch (${label}): ${fileRecord.path}`)
    }
    verifiedHashes += 1
    return { ...fileRecord, absolutePath, sha256: actualSha }
  }

  const mapAssetGroup = (items, groupLabel) =>
    (items || []).map(item => ({
      id: item.id,
      name: item.name,
      layer: item.layer,
      engine: item.engine,
      version: item.version,
      status: item.status,
      internalDeps: item.internalDeps || [],
      npmDeps: item.npmDeps || {},
      files: (item.files || []).map(f => verifyFileRecord(f, `${groupLabel}:${item.id}`)),
      evidence: item.evidence || {}
    }))

  const coreStyles = (registry.core?.styles || []).map(f => verifyFileRecord(f, 'core.styles'))
  const coreComponents = mapAssetGroup(registry.core?.components, 'core.components')
  const coreBlocks = mapAssetGroup(registry.core?.blocks, 'core.blocks')
  const styleFiles = (style.files || []).map(f => verifyFileRecord(f, `styles.${style.id}`))
  const extensions = mapAssetGroup(style.extensions, `styles.${style.id}.extensions`)

  const assets = (style.assets || []).map(asset => {
    const absolutePath = local(asset.path)
    const actualSha = sha256Of(absolutePath)
    if (actualSha !== asset.sha256) {
      throw new Error(`Asset hash mismatch: ${asset.id}`)
    }
    verifiedHashes += 1
    if (!asset.license) {
      throw new Error(`Asset license missing: ${asset.id}`)
    }
    const licenses = (asset.licenses || []).map(lic => local(lic))
    if (licenses.length === 0) {
      throw new Error(`Asset license files missing: ${asset.id}`)
    }
    return { ...asset, absolutePath, licenseFiles: licenses }
  })

  let syncTool = null
  if (existsSync(resolve(root, 'factory/sync-consumer.mjs'))) {
    syncTool = local('factory/sync-consumer.mjs')
  }

  return {
    schemaVersion: 2,
    factoryVersion: registry.factoryVersion,
    registry: local(registryPath),
    root,
    runtimeContract: registry.runtimeContract || {},
    style: {
      id: style.id,
      name: style.name,
      variant: style.variant || null,
      themeClass: style.themeClass,
      legacyThemeClass: style.legacyThemeClass || null,
      version: style.version,
      status: style.status,
      directionConfirmed: Boolean(style.directionConfirmed),
      productionReady: Boolean(style.productionReady),
      businessThemes: style.businessThemes || [],
      validation: style.validation || {},
      acceptance: style.acceptance || {}
    },
    design: local(style.design),
    usage: local(style.usage),
    tokens: local(style.tokens),
    core: {
      styles: coreStyles,
      components: coreComponents,
      blocks: coreBlocks
    },
    extensions,
    css: styleFiles,
    assets,
    syncTool,
    verifiedHashes,
    scope: 'read-only V2 registry, path, SHA-256, runtimeContract and lifecycle validation; not browser or suitability verification'
  }
}

export function inspectStyle(rootPath, styleId, { requireStable = false, registry: registryPath = 'registry.json' } = {}) {
  const root = realpathSync(resolve(rootPath))
  const local = path => {
    if (typeof path !== 'string' || isAbsolute(path)) throw new Error('Expected a library-relative path')
    const absolute = realpathSync(resolve(root, path))
    const rel = relative(root, absolute)
    if (rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw new Error('Asset escapes the library root')
    return absolute
  }
  const json = path => JSON.parse(readFileSync(local(path), 'utf8'))
  const registry = json(registryPath)
  const style = registry.styles?.find(x => x.id === styleId)
  if (!style) throw new Error(`Unknown style: ${styleId}`)

  if (registry.schemaVersion === 2) {
    return inspectV2({ root, local, json, registryPath, registry, style, requireStable })
  }

  if (requireStable && (style.status !== 'Stable' || !style.productionReady)) {
    throw new Error('Style is not Stable and production-ready')
  }
  if (style.status === 'Deprecated') throw new Error('Style is deprecated; select an active version')
  const indexPath = `${style.path}/component-index.json`
  const index = json(indexPath)
  const tokens = json(style.tokens)
  if (index.version !== style.version || tokens.version !== style.version) {
    throw new Error('Style, component index and token versions disagree')
  }
  const components = index.components.map(component => {
    const declared = style.components.find(x => x.id === component.id)
    if (!declared || declared.version !== component.version || declared.path !== component.path || declared.status !== component.status) {
      throw new Error(`Component index disagrees: ${component.id}`)
    }
    const absolutePath = local(component.path)
    const sha256 = sha256Of(absolutePath)
    if ((component.status === 'Stable' || component.sha256 !== undefined) && component.sha256 !== sha256) {
      throw new Error(`Component hash mismatch: ${component.id}`)
    }
    return { ...component, absolutePath, sha256 }
  })
  const manifest = json(`${style.path}/assets-manifest.json`)
  for (const asset of manifest.assets) {
    const hash = sha256Of(local(asset.path))
    if (hash !== asset.sha256) throw new Error(`Asset hash mismatch: ${asset.id}`)
    if (!asset.license) throw new Error(`Asset license missing: ${asset.id}`)
    for (const license of asset.licenses || []) local(license)
  }
  return {
    schemaVersion: 1,
    root,
    style: {
      id: style.id,
      version: style.version,
      status: style.status,
      productionReady: style.productionReady,
      validation: style.validation,
      acceptance: style.humanPomodoroAcceptance || style.humanVisualAcceptance
    },
    design: local(style.design),
    usage: local(`${style.path}/USAGE.md`),
    tokens: local(style.tokens),
    componentIndex: local(indexPath),
    entry: local(`${style.path}/index.ts`),
    css: ['tokens.css', 'components.css', 'fonts.css'].map(p => local(`${style.path}/${p}`)),
    components,
    assets: manifest.assets,
    scope: 'read-only index, path, hash and version validation; not browser or suitability verification'
  }
}

function parseCliFlags(flags) {
  let requireStable = false
  let registry = 'registry.json'
  for (let i = 0; i < flags.length; i++) {
    const arg = flags[i]
    if (arg === '--require-stable') {
      requireStable = true
    } else if (arg === '--registry' && flags[i + 1]) {
      registry = flags[++i]
    } else {
      throw new Error('Usage: node inspect-style.mjs <library-root> <style-id> [--require-stable] [--registry <path>]')
    }
  }
  return { requireStable, registry }
}

if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const [root, id, ...flags] = process.argv.slice(2)
    if (!root || !id) {
      throw new Error('Usage: node inspect-style.mjs <library-root> <style-id> [--require-stable] [--registry <path>]')
    }
    const opts = parseCliFlags(flags)
    console.log(JSON.stringify(inspectStyle(root, id, opts), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
