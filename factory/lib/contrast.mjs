const HEX_RE = /^#([a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i
const RGBA_COMMA_RE = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d*(?:\.\d+)?%?))?\s*\)$/i
const RGBA_SPACE_RE = /^rgba?\(\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)(?:\s*\/\s*(\d*(?:\.\d+)?%?))?\s*\)$/i

function parseAlpha(raw) {
  if (raw === undefined || raw === null || raw === '') return 1
  if (raw.endsWith('%')) {
    const pct = Number(raw.slice(0, -1))
    return Number.isFinite(pct) ? Math.min(1, Math.max(0, pct / 100)) : NaN
  }
  const num = Number(raw)
  return Number.isFinite(num) ? Math.min(1, Math.max(0, num)) : NaN
}

export function parseHexColor(hex) {
  if (typeof hex !== 'string') return null
  const match = hex.trim().match(HEX_RE)
  if (!match) return null
  const raw = match[1]
  if (raw.length === 3 || raw.length === 4) {
    const r = parseInt(raw[0] + raw[0], 16)
    const g = parseInt(raw[1] + raw[1], 16)
    const b = parseInt(raw[2] + raw[2], 16)
    const a = raw.length === 4 ? parseInt(raw[3] + raw[3], 16) / 255 : 1
    return { r, g, b, a }
  }
  const r = parseInt(raw.slice(0, 2), 16)
  const g = parseInt(raw.slice(2, 4), 16)
  const b = parseInt(raw.slice(4, 6), 16)
  const a = raw.length === 8 ? parseInt(raw.slice(6, 8), 16) / 255 : 1
  return { r, g, b, a }
}

export function parseColor(input) {
  if (typeof input !== 'string') return null
  const trimmed = input.trim()
  const hex = parseHexColor(trimmed)
  if (hex) return hex
  const match = trimmed.match(RGBA_COMMA_RE) || trimmed.match(RGBA_SPACE_RE)
  if (!match) return null
  const r = Number(match[1])
  const g = Number(match[2])
  const b = Number(match[3])
  const a = parseAlpha(match[4])
  if ([r, g, b, a].some(n => !Number.isFinite(n)) || r > 255 || g > 255 || b > 255) {
    return null
  }
  return { r, g, b, a }
}

function linearChannel(c255) {
  const s = c255 / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function compositeOver(fg, bg) {
  const alpha = fg.a ?? 1
  if (alpha >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 }
  return {
    r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
    g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
    b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
    a: 1
  }
}

export function relativeLuminance(rgb) {
  return (
    0.2126 * linearChannel(rgb.r) +
    0.7152 * linearChannel(rgb.g) +
    0.0722 * linearChannel(rgb.b)
  )
}

export function contrastRatio(fgColor, bgColor) {
  const fgParsed = parseColor(fgColor)
  const bgParsed = parseColor(bgColor)
  if (!fgParsed || !bgParsed) {
    throw new Error(`Invalid color pair for contrast check: fg=${fgColor}, bg=${bgColor}`)
  }
  if (bgParsed.a < 1) {
    throw new Error(`Background color for contrast check must be opaque: ${bgColor}`)
  }
  const fg = compositeOver(fgParsed, bgParsed)
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bgParsed)
  const raw = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  return {
    raw,
    rounded: Number(raw.toFixed(2))
  }
}

export function resolveColorToken(key, tokenMap, seen = new Set()) {
  if (seen.has(key)) return null
  const entry = tokenMap[key]
  if (!entry || typeof entry.value !== 'string') return null
  const value = entry.value.trim()
  const varMatch = value.match(/^var\(--sf-([a-z0-9-]+)\)$/)
  if (varMatch) {
    const nextSeen = new Set(seen)
    nextSeen.add(key)
    return resolveColorToken(varMatch[1], tokenMap, nextSeen)
  }
  return value
}

export function auditStyleContrast(baseTokens, businessThemes = {}, contrastPairs = []) {
  const results = []
  const failures = []

  const evaluateTheme = (themeLabel, mergedTokens) => {
    for (const pair of contrastPairs) {
      const fg = resolveColorToken(pair.fg, mergedTokens)
      const bg = resolveColorToken(pair.bg, mergedTokens)
      if (!fg || !bg) {
        const failure = {
          theme: themeLabel,
          id: pair.id,
          fgKey: pair.fg,
          bgKey: pair.bg,
          foreground: fg,
          background: bg,
          ratio: null,
          minRatio: pair.minRatio,
          passed: false,
          reason: `Unable to resolve color token(s) for ${pair.fg} / ${pair.bg}`
        }
        results.push(failure)
        failures.push(failure)
        continue
      }
      const { raw, rounded } = contrastRatio(fg, bg)
      const passed = raw >= pair.minRatio
      const record = {
        theme: themeLabel,
        id: pair.id,
        fgKey: pair.fg,
        bgKey: pair.bg,
        foreground: fg,
        background: bg,
        ratio: rounded,
        minRatio: pair.minRatio,
        passed
      }
      results.push(record)
      if (!passed) failures.push(record)
    }
  }

  evaluateTheme('default', baseTokens)

  for (const [themeName, overrides] of Object.entries(businessThemes || {})) {
    const merged = { ...baseTokens, ...overrides }
    evaluateTheme(`business:${themeName}`, merged)
  }

  return {
    passed: failures.length === 0,
    results,
    failures
  }
}
