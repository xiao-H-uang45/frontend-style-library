<script setup lang="ts">
import { computed } from 'vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'

export interface SfTabItem {
  value: string
  label: string
  disabled?: boolean
}

export interface SfTabsProps {
  label: string
  items: SfTabItem[]
}

const props = defineProps<SfTabsProps>()
const model = defineModel<string>({ default: '' })

const current = computed<string>(() => {
  const matched = props.items.find(item => !item.disabled && item.value === model.value)
  if (matched) return matched.value
  return props.items.find(item => !item.disabled)?.value ?? ''
})

const hasEnabled = computed(() => props.items.some(item => !item.disabled))
const listBindAttrs = computed<Record<string, unknown>>(() => ({
  'aria-label': props.label,
  onKeydown: handleListKeydown
}))

function handleModelUpdate(nextValue: string | number) {
  const normalized = String(nextValue)
  if (props.items.some(item => !item.disabled && item.value === normalized)) {
    model.value = normalized
  }
}

function getTriggerState(item: SfTabItem): 'active' | 'inactive' | 'disabled' {
  if (item.disabled) return 'disabled'
  return current.value === item.value ? 'active' : 'inactive'
}

function handleListKeydown(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const listEl = event.currentTarget as HTMLElement | null
  if (!listEl) return
  // Reka UI's RovingFocus moves document.activeElement synchronously; in unfocused Chromium tabs,
  // el.focus() updates activeElement without dispatching a focus event until window focus returns.
  queueMicrotask(() => {
    const active = typeof document !== 'undefined' ? document.activeElement : null
    if (!(active instanceof HTMLElement) || !listEl.contains(active)) return
    const nextVal = active.getAttribute('data-value')
    if (nextVal && nextVal !== current.value) {
      handleModelUpdate(nextVal)
    }
  })
}
</script>

<template>
  <TabsRoot
    class="sf-tabs"
    data-sf-component="tabs"
    data-sf-part="root"
    :data-sf-state="hasEnabled ? 'active' : 'disabled'"
    orientation="horizontal"
    activation-mode="automatic"
    :unmount-on-hide="false"
    :model-value="current || undefined"
    @update:model-value="handleModelUpdate"
  >
    <TabsList
      class="sf-tabs__list"
      data-sf-part="list"
      :loop="true"
      v-bind="listBindAttrs"
    >
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        class="sf-tabs__trigger"
        data-sf-part="trigger"
        :data-sf-state="getTriggerState(item)"
        :data-value="item.value"
        :value="item.value"
        :disabled="Boolean(item.disabled)"
      >
        {{ item.label }}
      </TabsTrigger>
    </TabsList>

    <TabsContent
      v-for="item in items"
      :key="item.value"
      class="sf-tabs__panel"
      data-sf-part="panel"
      :data-sf-state="current === item.value ? 'active' : 'inactive'"
      :value="item.value"
    >
      <slot :name="item.value" :value="item.value" />
    </TabsContent>
  </TabsRoot>
</template>
