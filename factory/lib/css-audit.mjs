import postcss from 'postcss'

const TARGET_PROP_RE = /^(color|background(-color)?|font(-family|-size|-weight)?|line-height|padding(-.+)?|margin(-.+)?|gap|row-gap|column-gap|border(-.+)?|box-shadow|text-shadow|outline(-.+)?|transition(-.+)?|opacity|clip-path|filter)$/
const EXEMPT_VALUES = new Set(['0', 'none', 'auto', 'inherit', 'transparent', 'currentColor', 'inset(50%)'])
const LITERAL_DESIGN_RE = /#[a-f0-9]{3,8}\b|\b\d+(?:\.\d+)?(px|rem|ms)\b|\brgba?\(|\bhsla?\(/i
const L3_VAR_RE = /^--sf-(art|shell|shape)-/

function extractVarCalls(value) {
  const calls = []
  let idx = 0
  while (idx < value.length) {
    const start = value.indexOf('var(', idx)
    if (start === -1) break
    let depth = 0
    let end = start + 3
    for (let i = start + 3; i < value.length; i++) {
      if (value[i] === '(') depth++
      else if (value[i] === ')') {
        depth--
        if (depth === 0) {
          end = i
          break
        }
      }
    }
    const inner = value.slice(start + 4, end).trim()
    // Split top-level comma for name + optional fallback
    let commaIdx = -1
    let innerDepth = 0
    for (let i = 0; i < inner.length; i++) {
      if (inner[i] === '(') innerDepth++
      else if (inner[i] === ')') innerDepth--
      else if (inner[i] === ',' && innerDepth === 0) {
        commaIdx = i
        break
      }
    }
    const varName = (commaIdx === -1 ? inner : inner.slice(0, commaIdx)).trim()
    const fallback = commaIdx === -1 ? null : inner.slice(commaIdx + 1).trim()
    calls.push({ varName, fallback })
    idx = start + 4
  }
  return calls
}

export function auditCssFile({ cssPath, cssContent, knownVars, isCore = false, enforceScope = true }) {
  const tree = postcss.parse(cssContent, { from: cssPath })
  const declarations = []
  const exemptions = []
  const problems = []

  tree.walkRules(rule => {
    if (rule.parent?.type === 'atrule' && /keyframes/i.test(rule.parent.name)) return
    const selectors = rule.selectors || [rule.selector]
    for (const sel of selectors) {
      if (/:root\b/.test(sel)) {
        problems.push(`${cssPath}:${rule.source?.start?.line ?? 0}: forbidden :root selector "${sel}"`)
      }
      if (enforceScope) {
        const scoped = /(\.sf-theme|\[data-sf-portal-theme|\[data-sf-component)/.test(sel)
        if (!scoped) {
          problems.push(`${cssPath}:${rule.source?.start?.line ?? 0}: unscoped selector "${sel}" (must scope to .sf-theme, [data-sf-portal-theme], or [data-sf-component])`)
        }
      }
    }
  })

  tree.walkDecls(decl => {
    const line = decl.source?.start?.line ?? 0
    const calls = extractVarCalls(decl.value)

    for (const call of calls) {
      if (!call.varName.startsWith('--sf-')) continue
      if (isCore && L3_VAR_RE.test(call.varName)) {
        problems.push(`${cssPath}:${line}: L3 style extension token ${call.varName} is forbidden in core layer`)
        continue
      }
      if (call.varName.startsWith('--sf-comp-')) {
        // L2 comp-* variables in core must provide a fallback or be known in style
        if (!knownVars.has(call.varName) && !call.fallback) {
          problems.push(`${cssPath}:${line}: L2 token ${call.varName} without L1 fallback`)
        }
        continue
      }
      if (!knownVars.has(call.varName)) {
        problems.push(`${cssPath}:${line}: unknown token ${call.varName}`)
      }
    }

    if (decl.prop.startsWith('--')) return
    if (!TARGET_PROP_RE.test(decl.prop)) return

    const entry = { line, property: decl.prop, value: decl.value }
    if (EXEMPT_VALUES.has(decl.value) || /^0 (auto|0)$/.test(decl.value)) {
      exemptions.push({ ...entry, reason: 'structural zero, inheritance, transparent paint, or sr-only clip' })
      return
    }

    const tokenized = decl.value.includes('var(--sf-')
    declarations.push({ ...entry, tokenized })
    if (!tokenized) {
      problems.push(`${cssPath}:${line}: untokenized declaration "${decl.prop}: ${decl.value}"`)
    }
    if (LITERAL_DESIGN_RE.test(decl.value)) {
      problems.push(`${cssPath}:${line}: literal design value in "${decl.prop}: ${decl.value}"`)
    }
  })

  const tokenizedCount = declarations.filter(d => d.tokenized).length
  return {
    file: cssPath,
    eligibleDeclarations: declarations.length,
    tokenizedDeclarations: tokenizedCount,
    coverage: declarations.length ? Number((tokenizedCount / declarations.length).toFixed(4)) : 1,
    exemptionsCount: exemptions.length,
    problems
  }
}

const FORBIDDEN_RUNTIME_PATTERNS = [
  { id: 'localStorage', re: /\blocalStorage\b/g },
  { id: 'sessionStorage', re: /\bsessionStorage\b/g },
  { id: 'indexedDB', re: /\bindexedDB\b/g },
  { id: 'document.cookie', re: /\bdocument\.cookie\b/g },
  { id: 'setInterval', re: /\bsetInterval\s*\(/g },
  { id: 'fetch', re: /\bfetch\s*\(/g },
  { id: 'XMLHttpRequest', re: /\bXMLHttpRequest\b/g },
  { id: 'WebSocket', re: /\bWebSocket\b/g }
]

function stripCommentsPreserveLines(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' '))
    .replace(/<!--[\s\S]*?-->/g, match => match.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, (match, prefix) => `${prefix}${' '.repeat(match.length - prefix.length)}`)
}

export function auditBusinessIsolation({ filePath, content }) {
  const cleaned = stripCommentsPreserveLines(content)
  const lines = cleaned.split('\n')
  const violations = []

  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i]
    for (const rule of FORBIDDEN_RUNTIME_PATTERNS) {
      rule.re.lastIndex = 0
      if (rule.re.test(lineText)) {
        violations.push({
          file: filePath,
          line: i + 1,
          rule: rule.id,
          message: `${filePath}:${i + 1}: forbidden business runtime API "${rule.id}" in style/core layer`
        })
      }
    }
  }
  return violations
}

export function auditAnatomyHooks({ filePath, meta, vueContent }) {
  const problems = []
  const templateMatch = vueContent.match(/<template[^>]*>([\s\S]*?)<\/template>/)
  if (!templateMatch) {
    return [`${filePath}: missing <template> block`]
  }
  const template = templateMatch[1]
  const compName = meta.anatomy?.component
  if (compName) {
    const compRe = new RegExp(`data-sf-component\\s*=\\s*["']${compName}["']`)
    if (!compRe.test(template)) {
      problems.push(`${filePath}: missing anatomy hook data-sf-component="${compName}"`)
    }
  }
  for (const part of meta.anatomy?.parts || []) {
    const partRe = new RegExp(`data-sf-part\\s*=\\s*["']${part}["']`)
    if (!partRe.test(template)) {
      problems.push(`${filePath}: missing declared anatomy hook data-sf-part="${part}"`)
    }
  }
  return problems
}
