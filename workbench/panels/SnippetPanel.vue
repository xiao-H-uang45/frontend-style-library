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
import { SfButton, SfPanel, SfDialog, NightHandheldFrame } from './vendor/style-factory'

const open = ref(false)
<\/script>

<template>
  <div class="${props.themeClass}" data-sf-theme="${props.styleId}">
    <NightHandheldFrame label="夜读掌机工作区">
      <SfPanel title="掌机卡槽面板">
        <SfButton variant="primary" @click="open = true">打开系统弹窗</SfButton>
        <SfDialog v-model:open="open" title="SYSTEM CHECK" description="确认写入掌机存档？">
          <p>弹窗自动继承 12px 深色屏框与 3D 实体键帽。</p>
          <template #footer>
            <SfButton variant="secondary" @click="open = false">取消</SfButton>
            <SfButton variant="primary" @click="open = false">确认</SfButton>
          </template>
        </SfDialog>
      </SfPanel>
    </NightHandheldFrame>
  </div>
</template>`
  }
  return `<script setup lang="ts">
import { ref } from 'vue'
import './vendor/style-factory/style.css'
import { SfButton, SfPanel, SfDialog } from './vendor/style-factory'

const open = ref(false)
<\/script>

<template>
  <div class="${props.themeClass}" data-sf-theme="${props.styleId}"${accentAttr}>
    <SfPanel title="业务面板">
      <SfButton variant="primary" @click="open = true">打开确认框</SfButton>
      <SfDialog v-model:open="open" title="操作确认" description="确认继续当前操作？">
        <p>弹窗自动穿透当前主题与强调色。</p>
        <template #footer>
          <SfButton variant="secondary" @click="open = false">取消</SfButton>
          <SfButton variant="primary" @click="open = false">确认</SfButton>
        </template>
      </SfDialog>
    </SfPanel>
  </div>
</template>`
})

const syncCommand = computed(() => {
  const parts = [
    'node factory/sync-consumer.mjs init \\',
    '  --source <path/to/frontend-style-library> \\',
    '  --target apps/web/src/vendor/style-factory \\',
    '  --lock apps/web/style-lock.json \\',
    `  --style ${props.styleId} \\`,
    '  --components SfButton,SfPanel,SfDialog \\'
  ]
  if (props.styleId === 'night-handheld') {
    parts.push('  --extensions NightHandheldFrame \\')
  }
  if (props.accent) {
    parts.push(`  --accent ${props.accent} \\`)
  }
  parts.push(props.styleId === 'pixel-art' ? '  --with-fonts' : '  --no-fonts')
  parts.push('')
  parts.push('# 校验只读同步区零篡改与许可完整：')
  parts.push('node factory/sync-consumer.mjs verify --lock apps/web/style-lock.json --json')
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
