<script setup lang="ts">
import { computed, useId } from 'vue'
import SfButton from './SfButton.vue'
const props = defineProps<{ label: string; items: { value: string; label: string; disabled?: boolean }[] }>()
const model = defineModel<string>({ default: '' })
const baseId = `sf-tabs-${useId()}`
const current = computed(() => props.items.find(x => !x.disabled && x.value === model.value)?.value ?? props.items.find(x => !x.disabled)?.value ?? '')
function onKey(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const group = (event.currentTarget as HTMLElement).parentElement
  const buttons = [...group!.querySelectorAll<HTMLButtonElement>('button[role="tab"]:not([disabled])')]
  if (!buttons.length) return
  const currentIndex = buttons.indexOf(event.currentTarget as HTMLButtonElement)
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
  event.preventDefault(); model.value = buttons[index].dataset.value!; buttons[index].focus()
}
</script>
<template><div class="sf-tabs"><div class="sf-tabs__list" role="tablist" :aria-label="label"><SfButton variant="quiet" v-for="(item, index) in items" :id="`${baseId}-tab-${index}`" :key="item.value" type="button" class="sf-tabs__tab" role="tab" :data-value="item.value" :aria-selected="current === item.value" :aria-controls="`${baseId}-panel-${index}`" :tabindex="current === item.value ? 0 : -1" :disabled="item.disabled" @click="model = item.value" @keydown="onKey">{{ item.label }}</SfButton></div><div v-for="(item, index) in items" :id="`${baseId}-panel-${index}`" :key="item.value" :hidden="current !== item.value" role="tabpanel" :aria-labelledby="`${baseId}-tab-${index}`" tabindex="0" class="sf-tabs__panel"><slot :name="item.value" :value="item.value"/></div></div></template>
