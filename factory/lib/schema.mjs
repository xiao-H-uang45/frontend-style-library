import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export function loadContracts(rootDir = '.') {
  const read = rel => JSON.parse(readFileSync(join(rootDir, rel), 'utf8'))
  return {
    tokenSchema: read('core/contracts/token-schema.json'),
    anatomySchema: read('core/contracts/anatomy-schema.json'),
    registrySchema: read('core/contracts/registry-schema.json')
  }
}

export function parseDimensionToPx(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed === '0') return 0
  const pxMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)px$/i)
  if (pxMatch) return Number(pxMatch[1])
  const remMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)rem$/i)
  if (remMatch) return Number(remMatch[1]) * 16
  return null
}

const COLOR_RE = /^(#([a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent|currentColor)$/i
const SINGLE_DIM_RE = /^(0|-?\d+(?:\.\d+)?(px|rem|em|%|vw|vh|ch|dvh|svh|lvh)|clamp\([^)]+\)|calc\([^)]+\)|var\(--sf-[a-z0-9-]+\))$/i
const NUMBER_RE = /^-?\d+(?:\.\d+)?$/
const DURATION_RE = /^(\d+(?:\.\d+)?(ms|s)|var\(--sf-[a-z0-9-]+\))$/i
const TIMING_RE = /^(linear|ease|ease-in|ease-out|ease-in-out|steps\([^)]+\)|cubic-bezier\([^)]+\)|var\(--sf-[a-z0-9-]+\))$/i
const ANGLE_RE = /^-?\d+(?:\.\d+)?(deg|rad|turn|grad)$/i
const VAR_REF_RE = /var\((--sf-[a-z0-9-]+)/g

function splitCssWhitespaceRespectingParens(value) {
  const parts = []
  let current = ''
  let depth = 0
  for (const ch of value.trim()) {
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    if (/\s/.test(ch) && depth === 0) {
      if (current) {
        parts.push(current)
        current = ''
      }
    } else {
      current += ch
    }
  }
  if (current) parts.push(current)
  return parts
}

function resolveTokenValue(key, tokenMap, seen = new Set()) {
  if (seen.has(key)) return null
  const entry = tokenMap[key]
  if (!entry || typeof entry.value !== 'string') return null
  const trimmed = entry.value.trim()
  const match = trimmed.match(/^var\(--sf-([a-z0-9-]+)\)$/)
  if (match) {
    const next = new Set(seen)
    next.add(key)
    return resolveTokenValue(match[1], tokenMap, next)
  }
  return trimmed
}

export function validateTokenValue(type, value) {
  if (typeof value !== 'string' || !value.trim()) {
    return `Token value must be a non-empty string`
  }
  const trimmed = value.trim()
  if (/^var\(--sf-[a-z0-9-]+\)$/.test(trimmed)) {
    return null
  }
  switch (type) {
    case 'color':
      return COLOR_RE.test(trimmed) ? null : `Invalid color value: ${trimmed}`
    case 'dimension': {
      const tokens = splitCssWhitespaceRespectingParens(trimmed)
      if (tokens.length === 0 || tokens.length > 4) {
        return `Invalid dimension value: ${trimmed}`
      }
      for (const token of tokens) {
        if (!SINGLE_DIM_RE.test(token)) {
          return `Invalid dimension segment "${token}" in "${trimmed}"`
        }
      }
      return null
    }
    case 'number':
      return NUMBER_RE.test(trimmed) ? null : `Invalid number value: ${trimmed}`
    case 'duration':
      return DURATION_RE.test(trimmed) ? null : `Invalid duration value: ${trimmed}`
    case 'timingFunction':
      return TIMING_RE.test(trimmed) ? null : `Invalid timingFunction value: ${trimmed}`
    case 'shadow':
      if (trimmed === 'none') return null
      if (!/(px|rem|em|\b0\b|var\(--sf-)/i.test(trimmed)) {
        return `Invalid shadow value: ${trimmed}`
      }
      return null
    case 'border':
      if (trimmed === 'none') return null
      if (!/(solid|dashed|dotted|double|groove|ridge|inset|outset|var\(--sf-)/i.test(trimmed)) {
        return `Invalid border value: ${trimmed}`
      }
      return null
    case 'fontFamily':
      return trimmed.length > 0 ? null : `Invalid fontFamily value`
    case 'filter':
      if (trimmed === 'none') return null
      return /^[a-z-]+\(.+\)$/i.test(trimmed) ? null : `Invalid filter value: ${trimmed}`
    case 'clipPath':
      if (trimmed === 'none') return null
      return /^(polygon|inset|circle|ellipse|path)\(.+\)$/i.test(trimmed) ? null : `Invalid clipPath value: ${trimmed}`
    case 'angle':
      return ANGLE_RE.test(trimmed) ? null : `Invalid angle value: ${trimmed}`
    case 'string':
      return null
    default:
      return `Unsupported token type: ${type}`
  }
}

export function validateStyleTokens(tokenDoc, tokenSchema, styleMeta = null) {
  const errors = []
  const warnings = []

  if (!tokenDoc || typeof tokenDoc !== 'object') {
    return { ok: false, errors: ['tokens.json must be an object'], warnings, l1Count: 0, l2Count: 0, l3Count: 0, totalTokens: 0 }
  }
  if (tokenDoc.schemaVersion !== 2) {
    errors.push(`Expected tokens.json schemaVersion=2, got ${tokenDoc.schemaVersion}`)
  }
  if (!tokenDoc.tokens || typeof tokenDoc.tokens !== 'object') {
    errors.push('Missing "tokens" map in tokens.json')
    return { ok: false, errors, warnings, l1Count: 0, l2Count: 0, l3Count: 0, totalTokens: 0 }
  }

  const requiredL1 = tokenSchema.requiredL1 || {}
  const allowedExt = tokenSchema.allowedExtensionPrefixes || []
  const allowedTypes = new Set(tokenSchema.allowedValueTypes || [])
  const forbiddenBusinessKeys = new Set(tokenSchema.businessThemeForbiddenKeys || [])
  const tokens = tokenDoc.tokens
  const businessThemes = tokenDoc.businessThemes || {}

  // Build known var set (all base tokens + business theme tokens + declared legacy aliases)
  const knownVars = new Set(Object.keys(tokens).map(k => `--sf-${k}`))
  for (const themeMap of Object.values(businessThemes)) {
    if (themeMap && typeof themeMap === 'object') {
      for (const key of Object.keys(themeMap)) {
        knownVars.add(`--sf-${key}`)
      }
    }
  }
  if (styleMeta?.legacyAliases && typeof styleMeta.legacyAliases === 'object') {
    for (const alias of Object.keys(styleMeta.legacyAliases)) {
      knownVars.add(alias.startsWith('--') ? alias : `--sf-${alias}`)
    }
  }

  // 1. Verify all 75 required L1 keys
  let l1Count = 0
  for (const [key, rule] of Object.entries(requiredL1)) {
    const entry = tokens[key]
    if (!entry) {
      errors.push(`Missing required L1 token: ${key}`)
      continue
    }
    l1Count++
    if (entry.type !== rule.type) {
      errors.push(`L1 token "${key}" must have type "${rule.type}", got "${entry.type}"`)
    }
    const valErr = validateTokenValue(rule.type, entry.value)
    if (valErr) errors.push(`L1 token "${key}": ${valErr}`)

    if (rule.exact !== undefined) {
      const resolved = resolveTokenValue(key, tokens)
      if (resolved !== rule.exact) {
        errors.push(`L1 token "${key}" must equal "${rule.exact}", got "${resolved ?? entry.value}"`)
      }
    }
    if (rule.minPx !== undefined) {
      const resolved = resolveTokenValue(key, tokens)
      const px = parseDimensionToPx(resolved)
      if (px === null) {
        errors.push(`L1 token "${key}" must resolve to a concrete px/rem dimension >= ${rule.minPx}px, got "${entry.value}"`)
      } else if (px < rule.minPx) {
        errors.push(`L1 token "${key}" is ${px}px, below required minimum ${rule.minPx}px`)
      }
    }
  }

  // 2. Verify all tokens in base map (naming, type, var references)
  let l2Count = 0
  let l3Count = 0
  for (const [key, entry] of Object.entries(tokens)) {
    if (!entry || typeof entry !== 'object') {
      errors.push(`Token "${key}" must be an object with { type, value }`)
      continue
    }
    if (!allowedTypes.has(entry.type)) {
      errors.push(`Token "${key}" has unsupported type "${entry.type}"`)
    }
    const isL1 = Object.prototype.hasOwnProperty.call(requiredL1, key)
    if (!isL1) {
      const matchedPrefix = allowedExt.find(prefix => key.startsWith(prefix))
      if (!matchedPrefix) {
        errors.push(`Non-L1 token "${key}" must start with an allowed extension prefix (${allowedExt.join(', ')})`)
      } else if (matchedPrefix === 'comp-') {
        l2Count++
      } else {
        l3Count++
      }
      const valErr = validateTokenValue(entry.type, entry.value)
      if (valErr) errors.push(`Token "${key}": ${valErr}`)
    }
    if (typeof entry.value === 'string') {
      for (const match of entry.value.matchAll(VAR_REF_RE)) {
        if (!knownVars.has(match[1])) {
          errors.push(`Token "${key}" references unknown variable ${match[1]}`)
        }
      }
    }
  }

  // 3. Verify businessThemes (forbidden overrides, naming, types, var references)
  for (const [themeName, themeMap] of Object.entries(businessThemes)) {
    if (!themeMap || typeof themeMap !== 'object') {
      errors.push(`businessThemes.${themeName} must be an object`)
      continue
    }
    for (const [key, entry] of Object.entries(themeMap)) {
      if (forbiddenBusinessKeys.has(key)) {
        errors.push(`businessThemes.${themeName} is forbidden from overriding "${key}"`)
        continue
      }
      const isL1 = Object.prototype.hasOwnProperty.call(requiredL1, key)
      const hasExtPrefix = allowedExt.some(prefix => key.startsWith(prefix))
      if (!isL1 && !hasExtPrefix) {
        errors.push(`businessThemes.${themeName} key "${key}" is neither an L1 token nor an allowed extension prefix`)
      }
      if (!entry || typeof entry !== 'object') {
        errors.push(`businessThemes.${themeName}.${key} must be an object with { type, value }`)
        continue
      }
      if (isL1 && entry.type !== requiredL1[key].type) {
        errors.push(`businessThemes.${themeName}.${key} must have type "${requiredL1[key].type}", got "${entry.type}"`)
      }
      const valErr = validateTokenValue(entry.type, entry.value)
      if (valErr) errors.push(`businessThemes.${themeName}.${key}: ${valErr}`)
      if (typeof entry.value === 'string') {
        for (const match of entry.value.matchAll(VAR_REF_RE)) {
          if (!knownVars.has(match[1])) {
            errors.push(`businessThemes.${themeName}.${key} references unknown variable ${match[1]}`)
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    l1Count,
    l2Count,
    l3Count,
    totalTokens: Object.keys(tokens).length
  }
}

export function validateComponentMeta(meta, anatomySchema) {
  const errors = []
  const rules = anatomySchema.componentMetaRules
  if (!meta || typeof meta !== 'object') {
    return { ok: false, errors: ['meta.json must be an object'] }
  }
  for (const field of rules.requiredFields) {
    if (meta[field] === undefined) {
      errors.push(`meta.json missing required field "${field}"`)
    }
  }
  if (meta.schemaVersion !== 2) {
    errors.push(`meta.json schemaVersion must be 2, got ${meta.schemaVersion}`)
  }
  if (!rules.allowedLayers.includes(meta.layer)) {
    errors.push(`meta.json invalid layer "${meta.layer}"`)
  }
  if (!rules.allowedEngines.includes(meta.engine)) {
    errors.push(`meta.json invalid engine "${meta.engine}"`)
  }
  if (!rules.allowedStatuses.includes(meta.status)) {
    errors.push(`meta.json invalid status "${meta.status}"`)
  }
  const idPattern = meta.layer === 'extensions' ? new RegExp(rules.extensionIdPattern) : new RegExp(rules.coreIdPattern)
  if (typeof meta.id !== 'string' || !idPattern.test(meta.id)) {
    errors.push(`meta.json id "${meta.id}" does not match pattern ${idPattern}`)
  }

  const attrs = anatomySchema.attributes
  const compPattern = new RegExp(attrs.component.pattern)
  const partPattern = new RegExp(attrs.part.pattern)
  const allowedStates = new Set(attrs.state.allowedValues)

  if (!meta.anatomy || typeof meta.anatomy !== 'object') {
    errors.push('meta.json missing anatomy object')
  } else {
    if (typeof meta.anatomy.component !== 'string' || !compPattern.test(meta.anatomy.component)) {
      errors.push(`Invalid anatomy.component "${meta.anatomy.component}"`)
    }
    if (!Array.isArray(meta.anatomy.parts) || meta.anatomy.parts.length === 0) {
      errors.push('anatomy.parts must be a non-empty array')
    } else {
      for (const part of meta.anatomy.parts) {
        if (typeof part !== 'string' || !partPattern.test(part)) {
          errors.push(`Invalid anatomy part "${part}"`)
        }
      }
    }
    if (Array.isArray(meta.anatomy.states)) {
      for (const state of meta.anatomy.states) {
        if (!allowedStates.has(state)) {
          errors.push(`Invalid anatomy state "${state}" (allowed: ${attrs.state.allowedValues.join(', ')})`)
        }
      }
    } else {
      errors.push('anatomy.states must be an array')
    }
  }

  if (!Array.isArray(meta.internalDeps)) {
    errors.push('internalDeps must be an array')
  }
  if (!meta.npmDeps || typeof meta.npmDeps !== 'object' || Array.isArray(meta.npmDeps)) {
    errors.push('npmDeps must be an object')
  }
  if (!Array.isArray(meta.files) || meta.files.length === 0) {
    errors.push('files must be a non-empty array')
  }

  return { ok: errors.length === 0, errors }
}

const SHA256_RE = /^[a-f0-9]{64}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function validateRegistry(registry, registrySchema) {
  const errors = []
  if (!registry || typeof registry !== 'object') {
    return { ok: false, errors: ['Registry must be an object'] }
  }
  for (const field of registrySchema.required) {
    if (registry[field] === undefined) {
      errors.push(`Registry missing required field "${field}"`)
    }
  }
  if (registry.schemaVersion !== 2) {
    errors.push(`Registry schemaVersion must be 2, got ${registry.schemaVersion}`)
  }
  if (typeof registry.updatedAt !== 'string' || !DATE_RE.test(registry.updatedAt)) {
    errors.push(`Registry updatedAt must match YYYY-MM-DD, got "${registry.updatedAt}"`)
  }
  if (!registry.runtimeContract || typeof registry.runtimeContract.vue !== 'string' || typeof registry.runtimeContract['reka-ui'] !== 'string') {
    errors.push('Registry runtimeContract must declare string ranges for vue and reka-ui')
  }

  const checkFileRecord = (file, ctx) => {
    if (!file || typeof file.path !== 'string' || !file.path) {
      errors.push(`${ctx}: file entry missing path`)
    }
    if (typeof file?.sha256 !== 'string' || !SHA256_RE.test(file.sha256)) {
      errors.push(`${ctx}: invalid sha256 for ${file?.path}`)
    }
  }

  if (!registry.core || typeof registry.core !== 'object') {
    errors.push('Registry missing core section')
  } else {
    for (const s of registry.core.styles || []) checkFileRecord(s, 'core.styles')
    for (const layer of ['components', 'blocks']) {
      if (!Array.isArray(registry.core[layer])) {
        errors.push(`Registry core.${layer} must be an array`)
        continue
      }
      for (const comp of registry.core[layer]) {
        if (!comp.id || !comp.version || !comp.status) {
          errors.push(`core.${layer} entry missing id/version/status`)
        }
        for (const f of comp.files || []) checkFileRecord(f, `core.${layer}.${comp.id}`)
      }
    }
  }

  if (!Array.isArray(registry.styles) || registry.styles.length === 0) {
    errors.push('Registry styles must be a non-empty array')
  } else {
    const styleIds = new Set()
    for (const style of registry.styles) {
      if (!style.id || !/^[a-z][a-z0-9-]*$/.test(style.id)) {
        errors.push(`Invalid style id "${style.id}"`)
      } else if (styleIds.has(style.id)) {
        errors.push(`Duplicate style id "${style.id}"`)
      } else {
        styleIds.add(style.id)
      }
      for (const req of ['name', 'themeClass', 'version', 'status', 'design', 'usage', 'tokens']) {
        if (typeof style[req] !== 'string' || !style[req]) {
          errors.push(`Style "${style.id}" missing required string field "${req}"`)
        }
      }
      if (typeof style.directionConfirmed !== 'boolean' || typeof style.productionReady !== 'boolean') {
        errors.push(`Style "${style.id}" directionConfirmed and productionReady must be booleans`)
      }
      for (const f of style.files || []) checkFileRecord(f, `styles.${style.id}.files`)
      for (const ext of style.extensions || []) {
        for (const f of ext.files || []) checkFileRecord(f, `styles.${style.id}.extensions.${ext.id}`)
      }
      for (const asset of style.assets || []) {
        if (typeof asset.sha256 !== 'string' || !SHA256_RE.test(asset.sha256)) {
          errors.push(`styles.${style.id}.assets.${asset.id}: invalid sha256`)
        }
        if (!Array.isArray(asset.licenses) || asset.licenses.length === 0) {
          errors.push(`styles.${style.id}.assets.${asset.id}: must declare upstream licenses[]`)
        }
      }
    }
  }

  return { ok: errors.length === 0, errors }
}
