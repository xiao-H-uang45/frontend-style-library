<script setup lang="ts">
import { computed, ref } from 'vue'
import type { WorkbenchStyleId } from './StyleStage.vue'

const props = defineProps<{
  styleId: WorkbenchStyleId
  themeClass: string
  accent: string | null
}>()

const copiedKey = ref<string | null>(null)

const vueSnippet = computed(() => {
  const accentAttr = props.accent ? ` data-sf-accent="${props.accent}"` : ''
  if (props.styleId === 'night-handheld') {
    return `<script setup lang="ts">
import { ref } from 'vue'
import './vendor/style-factory/style.css'
import {
  SfPanel, SfInput, SfSelect, SfCheckbox, SfProgress, SfDialog,
  NightHandheldFrame, NightMilestone
} from './vendor/style-factory'

const note = ref('')
const mode = ref('read')
const done = ref(false)
const open = ref(false)
<\/script>

<template>
  <div class="${props.themeClass}" data-sf-theme="${props.styleId}">
    <NightHandheldFrame label="夜读打卡掌机">
      <SfPanel title="今夜阅读卡槽">
        <SfInput v-model="note" label="章节笔记" />
        <SfSelect v-model="mode" label="模式" :options="[{ value: 'read', label: '精读' }]" />
        <SfCheckbox v-model="done" label="标记今日已完成" />
        <SfProgress label="本周阅读进度" :value="75" />
        <NightMilestone title="连续第 3 晚打卡" description="文案与统计由业务层传入" />
      </SfPanel>
      <SfDialog v-model:open="open" title="SAVE LOG" description="确认写入本地存档？" />
    </NightHandheldFrame>
  </div>
</template>`
  }
  return `<script setup lang="ts">
import { ref } from 'vue'
import './vendor/style-factory/style.css'
import {
  SfPanel, SfProgress, SfTabs, SfDialog, SfTimerDisplay, SfDateInput
} from './vendor/style-factory'

const tab = ref('focus')
const due = ref('2026-12-07')
const seconds = ref(1500)
const running = ref(false)
const open = ref(false)
<\/script>

<template>
  <div class="${props.themeClass}" data-sf-theme="${props.styleId}"${accentAttr}>
    <SfPanel title="专注会话工作区">
      <SfTimerDisplay :remaining-seconds="seconds" :running="running" @start="running = true" @pause="running = false" @reset="seconds = 1500" />
      <SfProgress label="今日目标进度" :value="68" />
      <SfDateInput v-model="due" label="计划日期" />
      <SfTabs v-model="tab" label="视图" :items="[{ value: 'focus', label: '专注' }, { value: 'review', label: '复盘' }]">
        <template #focus>专注队列</template>
        <template #review>复盘总结</template>
      </SfTabs>
      <SfDialog v-model:open="open" title="操作确认" description="弹窗自动继承主题与强调色。" />
    </SfPanel>
  </div>
</template>`
})

const syncCommand = computed(() => {
  const isHandheld = props.styleId === 'night-handheld'
  const components = isHandheld
    ? 'SfPanel,SfInput,SfSelect,SfCheckbox,SfProgress,SfDialog'
    : 'SfPanel,SfProgress,SfTabs,SfDialog,SfTimerDisplay,SfDateInput'
  const targetApp = isHandheld ? 'apps/reading-v2' : 'apps/pomodoro-v2'
  const parts = [
    'node factory/sync-consumer.mjs init \\',
    '  --source <path/to/frontend-style-library> \\',
    `  --target ${targetApp}/src/vendor/style-factory \\`,
    `  --lock ${targetApp}/style-lock.json \\`,
    `  --style ${props.styleId} \\`,
    `  --components ${components} \\`
  ]
  if (isHandheld) {
    parts.push('  --extensions NightHandheldFrame,NightMilestone \\')
  }
  if (props.accent) {
    parts.push(`  --accent ${props.accent} \\`)
  }
  if (props.styleId === 'soft-aura') {
    parts.push('  --no-fonts')
  } else {
    parts.push(props.styleId === 'pixel-art' ? '  --with-fonts \\' : '  --no-fonts \\')
    parts.push('  --require-stable')
  }
  parts.push('')
  parts.push('# 校验只读同步区零篡改与许可完整（含自动展开 internalDeps 如 SfButton）：')
  parts.push(`node factory/sync-consumer.mjs verify --lock ${targetApp}/style-lock.json --json`)
  return parts.join('\n')
})

async function copyText(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = null
    }, 1800)
  } catch {
    copiedKey.value = null
  }
}
</script>

<template>
  <div class="wb-code-grid">
    <div class="wb-code-card">
      <div class="wb-code-card__head">
        <strong>Vue 3 消费示例（{{ styleId }}<template v-if="accent"> / {{ accent }}</template>）</strong>
        <button type="button" class="wb-copy-btn" @click="copyText('vue', vueSnippet)">
          {{ copiedKey === 'vue' ? '已复制' : '复制代码' }}
        </button>
      </div>
      <pre class="wb-pre"><code>{{ vueSnippet }}</code></pre>
    </div>

    <div class="wb-code-card">
      <div class="wb-code-card__head">
        <strong>factory/sync-consumer.mjs 源码同步命令</strong>
        <button type="button" class="wb-copy-btn" @click="copyText('cli', syncCommand)">
          {{ copiedKey === 'cli' ? '已复制' : '复制命令' }}
        </button>
      </div>
      <pre class="wb-pre"><code>{{ syncCommand }}</code></pre>
    </div>
  </div>
</template>
