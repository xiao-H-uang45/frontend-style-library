<script setup lang="ts">
import { computed, ref } from 'vue'

export interface TokenEntry {
  type: string
  value: string
}

export interface TokenDocument {
  styleId: string
  tokens: Record<string, TokenEntry>
  businessThemes?: Record<string, Record<string, TokenEntry>>
}

const props = defineProps<{
  tokenDoc: TokenDocument
  requiredL1Keys: string[]
  accent: string | null
}>()

const activeLayer = ref<'all' | 'L1' | 'L2' | 'L3' | 'accent'>('L1')
const query = ref('')

const l1Set = computed(() => new Set(props.requiredL1Keys))

interface DisplayToken {
  key: string
  varName: string
  layer: 'L1' | 'L2' | 'L3' | 'accent'
  type: string
  value: string
  swatchColor: string | null
}

function resolveColorSwatch(
  key: string,
  entry: TokenEntry,
  tokens: Record<string, TokenEntry>,
  accentOverrides: Record<string, TokenEntry>
): string | null {
  if (entry.type !== 'color') return null
  const seen = new Set<string>()
  let curKey: string | null = key
  let curVal = entry.value.trim()
  while (curVal.startsWith('var(--sf-') && curVal.endsWith(')')) {
    const refKey = curVal.slice(9, -1)
    if (seen.has(refKey)) return null
    seen.add(refKey)
    curKey = refKey
    const nextEntry = accentOverrides[curKey] || tokens[curKey]
    if (!nextEntry) return null
    curVal = nextEntry.value.trim()
  }
  return curVal
}

const allEntries = computed<DisplayToken[]>(() => {
  const base = props.tokenDoc.tokens || {}
  const accentMap = (props.accent && props.tokenDoc.businessThemes?.[props.accent]) || {}
  const list: DisplayToken[] = []

  for (const [key, entry] of Object.entries(base)) {
    const layer: 'L1' | 'L2' | 'L3' = l1Set.value.has(key)
      ? 'L1'
      : key.startsWith('comp-')
        ? 'L2'
        : 'L3'
    const effective = accentMap[key] || entry
    list.push({
      key,
      varName: `--sf-${key}`,
      layer,
      type: effective.type,
      value: effective.value,
      swatchColor: resolveColorSwatch(key, effective, base, accentMap)
    })
  }

  for (const [themeName, themeMap] of Object.entries(props.tokenDoc.businessThemes || {})) {
    for (const [key, entry] of Object.entries(themeMap)) {
      list.push({
        key: `${themeName}.${key}`,
        varName: `--sf-${key} [${themeName}]`,
        layer: 'accent',
        type: entry.type,
        value: entry.value,
        swatchColor: resolveColorSwatch(key, entry, base, themeMap)
      })
    }
  }

  return list
})

const counts = computed(() => {
  let l1 = 0
  let l2 = 0
  let l3 = 0
  let accentCount = 0
  for (const item of allEntries.value) {
    if (item.layer === 'L1') l1++
    else if (item.layer === 'L2') l2++
    else if (item.layer === 'L3') l3++
    else accentCount++
  }
  return { l1, l2, l3, accentCount, total: allEntries.value.length }
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return allEntries.value.filter(item => {
    if (activeLayer.value !== 'all' && item.layer !== activeLayer.value) return false
    if (!q) return true
    return (
      item.varName.toLowerCase().includes(q) ||
      item.value.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
    )
  })
})
</script>

<template>
  <div style="display: grid; gap: 12px;">
    <div class="wb-token-controls">
      <div class="wb-seg" role="group" aria-label="Token 层级筛选">
        <button
          type="button"
          class="wb-seg__btn"
          :aria-pressed="activeLayer === 'L1'"
          @click="activeLayer = 'L1'"
        >
          L1 语义 ({{ counts.l1 }})
        </button>
        <button
          type="button"
          class="wb-seg__btn"
          :aria-pressed="activeLayer === 'L2'"
          @click="activeLayer = 'L2'"
        >
          L2 组件 ({{ counts.l2 }})
        </button>
        <button
          type="button"
          class="wb-seg__btn"
          :aria-pressed="activeLayer === 'L3'"
          @click="activeLayer = 'L3'"
        >
          L3 扩展 ({{ counts.l3 }})
        </button>
        <button
          v-if="counts.accentCount > 0"
          type="button"
          class="wb-seg__btn"
          :aria-pressed="activeLayer === 'accent'"
          @click="activeLayer = 'accent'"
        >
          业务强调 ({{ counts.accentCount }})
        </button>
        <button
          type="button"
          class="wb-seg__btn"
          :aria-pressed="activeLayer === 'all'"
          @click="activeLayer = 'all'"
        >
          全部 ({{ counts.total }})
        </button>
      </div>

      <input
        v-model="query"
        class="wb-search"
        type="search"
        placeholder="按变量名、类型或值过滤（如 accent / shadow / z-）"
        aria-label="过滤 Token"
      />
    </div>

    <div class="wb-token-grid">
      <div v-for="item in filtered" :key="`${item.layer}:${item.key}`" class="wb-token-item">
        <div class="wb-token-item__top">
          <span
            v-if="item.swatchColor"
            class="wb-swatch"
            :style="{ backgroundColor: item.swatchColor }"
            :title="item.swatchColor"
          />
          <span class="wb-token-item__key">{{ item.varName }}</span>
        </div>
        <div class="wb-token-item__val">{{ item.layer }} · {{ item.type }} = {{ item.value }}</div>
      </div>
    </div>
  </div>
</template>
