#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ensureWithin, toPosix } from './lib/paths.mjs'
import { loadContracts } from './lib/schema.mjs'

function parseArgs(argv) {
  const opts = {
    name: null,
    engine: 'native',
    layer: 'components',
    style: null,
    root: '.'
  }
  const positional = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--engine' && argv[i + 1]) opts.engine = argv[++i]
    else if (arg === '--layer' && argv[i + 1]) opts.layer = argv[++i]
    else if (arg === '--style' && argv[i + 1]) opts.style = argv[++i]
    else if (arg === '--root' && argv[i + 1]) opts.root = argv[++i]
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`)
    else positional.push(arg)
  }
  opts.name = positional[0] || null
  return opts
}

function normalizeLayer(layer) {
  const map = {
    component: 'components',
    components: 'components',
    block: 'blocks',
    blocks: 'blocks',
    extension: 'extensions',
    extensions: 'extensions'
  }
  if (!map[layer]) {
    throw new Error(`Invalid --layer "${layer}". Expected components|blocks|extensions`)
  }
  return map[layer]
}

function toKebabAnatomy(name, layer) {
  const stripped = layer === 'extensions' ? name : name.replace(/^Sf/, '')
  return stripped
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function renderVue({ id, anatomyName, engine }) {
  if (engine === 'reka-ui') {
    return `<script setup lang="ts">
import { computed } from 'vue'
import { Primitive } from 'reka-ui'

export interface ${id}Props {
  variant?: 'default' | 'primary' | 'secondary'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  as?: string
}

const props = withDefaults(defineProps<${id}Props>(), {
  variant: 'default',
  size: 'medium',
  disabled: false,
  as: 'div'
})

const state = computed(() => (props.disabled ? 'disabled' : 'idle'))
</script>

<template>
  <Primitive
    :as="props.as"
    class="sf-${anatomyName}"
    data-sf-component="${anatomyName}"
    data-sf-part="root"
    :data-sf-variant="props.variant"
    :data-sf-size="props.size"
    :data-sf-state="state"
    :aria-disabled="props.disabled || undefined"
  >
    <span data-sf-part="content">
      <slot />
    </span>
  </Primitive>
</template>
`
  }

  return `<script setup lang="ts">
import { computed } from 'vue'

export interface ${id}Props {
  variant?: 'default' | 'primary' | 'secondary'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
}

const props = withDefaults(defineProps<${id}Props>(), {
  variant: 'default',
  size: 'medium',
  disabled: false
})

const state = computed(() => (props.disabled ? 'disabled' : 'idle'))
</script>

<template>
  <div
    class="sf-${anatomyName}"
    data-sf-component="${anatomyName}"
    data-sf-part="root"
    :data-sf-variant="props.variant"
    :data-sf-size="props.size"
    :data-sf-state="state"
    :aria-disabled="props.disabled || undefined"
  >
    <span data-sf-part="content">
      <slot />
    </span>
  </div>
</template>
`
}

function renderCss({ anatomyName }) {
  return `/* Skeleton styles for ${anatomyName} (zero brand skinning, L1 + L2 fallback only). */
:where(.sf-theme) [data-sf-component="${anatomyName}"][data-sf-part="root"],
:where([data-sf-portal-theme]) [data-sf-component="${anatomyName}"][data-sf-part="root"] {
  display: inline-flex;
  align-items: center;
  gap: var(--sf-comp-${anatomyName}-gap, var(--sf-space-2));
  min-height: var(--sf-comp-${anatomyName}-height, var(--sf-control-height-md));
  padding: var(--sf-comp-${anatomyName}-padding-y, var(--sf-space-2)) var(--sf-comp-${anatomyName}-padding-x, var(--sf-space-4));
  color: var(--sf-comp-${anatomyName}-color, var(--sf-color-text));
  background-color: var(--sf-comp-${anatomyName}-bg, var(--sf-color-surface));
  border: var(--sf-border-width) solid var(--sf-comp-${anatomyName}-border, var(--sf-color-border));
  border-radius: var(--sf-comp-${anatomyName}-radius, var(--sf-radius-control));
  transition-duration: var(--sf-motion-fast);
  transition-timing-function: var(--sf-motion-easing);
}

:where(.sf-theme) [data-sf-component="${anatomyName}"][data-sf-state="disabled"],
:where([data-sf-portal-theme]) [data-sf-component="${anatomyName}"][data-sf-state="disabled"] {
  opacity: var(--sf-opacity-disabled);
}
`
}

function renderSpec({ id, anatomyName }) {
  return `import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ${id} from './${id}.vue'

describe('${id}', () => {
  it('renders required anatomy hooks and slot content', () => {
    const wrapper = mount(${id}, {
      slots: { default: '示例内容' }
    })
    expect(wrapper.attributes('data-sf-component')).toBe('${anatomyName}')
    expect(wrapper.attributes('data-sf-part')).toBe('root')
    expect(wrapper.attributes('data-sf-state')).toBe('idle')
    expect(wrapper.text()).toContain('示例内容')
  })

  it('reflects disabled state in anatomy and aria-disabled', () => {
    const wrapper = mount(${id}, {
      props: { disabled: true }
    })
    expect(wrapper.attributes('data-sf-state')).toBe('disabled')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })
})
`
}

export function scaffoldComponent({
  name,
  engine = 'native',
  layer = 'components',
  style = null,
  root = '.'
} = {}) {
  const absRoot = resolve(root)
  const { anatomySchema } = loadContracts(absRoot)
  const rules = anatomySchema.componentMetaRules
  const normalizedLayer = normalizeLayer(layer)

  if (!name || typeof name !== 'string') {
    throw new Error('Component name is required (e.g. SfBadge or NightMeter)')
  }
  if (!rules.allowedEngines.includes(engine)) {
    throw new Error(`Invalid --engine "${engine}". Allowed: ${rules.allowedEngines.join(', ')}`)
  }

  const idPattern = normalizedLayer === 'extensions'
    ? new RegExp(rules.extensionIdPattern)
    : new RegExp(rules.coreIdPattern)
  if (!idPattern.test(name)) {
    throw new Error(
      normalizedLayer === 'extensions'
        ? `Invalid extension name "${name}": must match ${rules.extensionIdPattern}`
        : `Invalid core component name "${name}": must start with "Sf" and use PascalCase (${rules.coreIdPattern})`
    )
  }

  let targetRelDir
  if (normalizedLayer === 'extensions') {
    if (!style) {
      throw new Error('--style <id> is required when --layer extensions is specified')
    }
    const styleDir = ensureWithin(absRoot, join('styles', style))
    if (!existsSync(styleDir)) {
      throw new Error(`Style directory does not exist: styles/${style}`)
    }
    targetRelDir = existsSync(join(styleDir, 'v2', 'style.json'))
      ? join('styles', style, 'v2', 'extensions', name)
      : join('styles', style, 'extensions', name)
  } else {
    targetRelDir = join('core', normalizedLayer, name)
  }

  const absTargetDir = ensureWithin(absRoot, targetRelDir)
  if (existsSync(absTargetDir)) {
    throw new Error(`Refusing to overwrite existing component directory: ${toPosix(targetRelDir)}`)
  }

  const pkgPath = join(absRoot, 'package.json')
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : {}
  const rekaVer = pkg.dependencies?.['reka-ui'] || '2.12.0'
  const npmDeps = engine === 'reka-ui' ? { 'reka-ui': rekaVer.startsWith('^') ? rekaVer : `^${rekaVer}` } : {}
  const anatomyName = toKebabAnatomy(name, normalizedLayer)

  const meta = {
    schemaVersion: 2,
    id: name,
    name: name.replace(/^Sf/, ''),
    layer: normalizedLayer,
    engine,
    version: '2.0.0-draft.1',
    status: 'Draft',
    description: `${name} draft scaffold (${engine} engine).`,
    anatomy: {
      component: anatomyName,
      parts: ['root', 'content'],
      states: ['idle', 'disabled']
    },
    internalDeps: [],
    npmDeps,
    files: [`${name}.vue`, `${name}.css`, `${name}.spec.ts`, 'meta.json'],
    evidence: {}
  }

  mkdirSync(absTargetDir, { recursive: true })
  const created = []
  const write = (fileName, content) => {
    const absFile = join(absTargetDir, fileName)
    writeFileSync(absFile, content, 'utf8')
    created.push(toPosix(relative(absRoot, absFile)))
  }

  write(`${name}.vue`, renderVue({ id: name, anatomyName, engine }))
  write(`${name}.css`, renderCss({ anatomyName }))
  write(`${name}.spec.ts`, renderSpec({ id: name, anatomyName }))
  write('meta.json', JSON.stringify(meta, null, 2) + '\n')

  return {
    ok: true,
    id: name,
    layer: normalizedLayer,
    engine,
    directory: toPosix(targetRelDir),
    files: created,
    nextSteps: [
      `Implement props/accessibility in ${toPosix(join(targetRelDir, `${name}.vue`))}`,
      `Register sandbox card in workbench/ once Stage 2 workbench is active`,
      `Run npm run v2:registry && npm run v2:audit`
    ]
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opts = parseArgs(process.argv.slice(2))
    const result = scaffoldComponent(opts)
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
