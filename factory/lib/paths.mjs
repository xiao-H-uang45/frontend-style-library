import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'

export function toPosix(filePath) {
  return filePath.split(sep).join('/')
}

export function ensureWithin(rootDir, targetPath) {
  const absRoot = resolve(rootDir)
  const absTarget = resolve(absRoot, targetPath)
  const rel = relative(absRoot, absTarget)
  if (rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`Path escapes root directory: ${targetPath}`)
  }
  if (existsSync(absRoot) && existsSync(absTarget)) {
    const realRoot = realpathSync(absRoot)
    const realTarget = realpathSync(absTarget)
    const realRel = relative(realRoot, realTarget)
    if (realRel.startsWith('..') || isAbsolute(realRel)) {
      throw new Error(`Symlink escapes root directory: ${targetPath}`)
    }
  }
  return absTarget
}

export function discoverStyles(rootDir = '.') {
  const absRoot = resolve(rootDir)
  const stylesRoot = join(absRoot, 'styles')
  if (!existsSync(stylesRoot)) return []

  const entries = readdirSync(stylesRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()

  const discovered = []
  for (const id of entries) {
    const styleDir = join(stylesRoot, id)
    const v2StyleFile = join(styleDir, 'v2', 'style.json')
    const directStyleFile = join(styleDir, 'style.json')

    if (existsSync(v2StyleFile)) {
      const configDir = join(styleDir, 'v2')
      const extensionsDirs = [join(configDir, 'extensions'), join(styleDir, 'extensions')].filter(dir => existsSync(dir))
      discovered.push({
        id,
        styleDir,
        configDir,
        isV2Subdir: true,
        styleFile: v2StyleFile,
        tokensFile: join(configDir, 'tokens.json'),
        tokensCssFile: join(configDir, 'tokens.css'),
        skinCssFile: existsSync(join(configDir, 'skin.css'))
          ? join(configDir, 'skin.css')
          : existsSync(join(styleDir, 'skin.css'))
            ? join(styleDir, 'skin.css')
            : null,
        fontsCssFile: existsSync(join(configDir, 'fonts.css'))
          ? join(configDir, 'fonts.css')
          : existsSync(join(styleDir, 'fonts.css'))
            ? join(styleDir, 'fonts.css')
            : null,
        assetsManifestFile: existsSync(join(configDir, 'assets-manifest.json'))
          ? join(configDir, 'assets-manifest.json')
          : existsSync(join(styleDir, 'assets-manifest.json'))
            ? join(styleDir, 'assets-manifest.json')
            : null,
        extensionsDir: extensionsDirs[0] || null,
        extensionsDirs
      })
    } else if (existsSync(directStyleFile)) {
      const extensionsDirs = existsSync(join(styleDir, 'extensions')) ? [join(styleDir, 'extensions')] : []
      discovered.push({
        id,
        styleDir,
        configDir: styleDir,
        isV2Subdir: false,
        styleFile: directStyleFile,
        tokensFile: join(styleDir, 'tokens.json'),
        tokensCssFile: join(styleDir, 'tokens.css'),
        skinCssFile: existsSync(join(styleDir, 'skin.css'))
          ? join(styleDir, 'skin.css')
          : null,
        fontsCssFile: existsSync(join(styleDir, 'fonts.css'))
          ? join(styleDir, 'fonts.css')
          : null,
        assetsManifestFile: existsSync(join(styleDir, 'assets-manifest.json'))
          ? join(styleDir, 'assets-manifest.json')
          : null,
        extensionsDir: extensionsDirs[0] || null,
        extensionsDirs
      })
    }
  }
  return discovered
}

export function defaultRegistryPath(rootDir = '.') {
  const absRoot = resolve(rootDir)
  const styles = discoverStyles(absRoot)
  if (styles.some(s => s.isV2Subdir) || existsSync(join(absRoot, 'v2', 'registry.json'))) {
    return 'v2/registry.json'
  }
  return 'registry.json'
}

export function listFilesRecursive(dirPath, filterFn = () => true) {
  if (!existsSync(dirPath)) return []
  const results = []
  const walk = current => {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(current, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else if (entry.isFile() && filterFn(full)) {
        results.push(full)
      }
    }
  }
  if (statSync(dirPath).isDirectory()) walk(dirPath)
  return results
}
