<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from 'vue'
import SfButton from './SfButton.vue'
withDefaults(defineProps<{ title: string; description?: string; closeLabel?: string; closeOnBackdrop?: boolean }>(), { closeLabel: '关闭', closeOnBackdrop: true })
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ close: []; unsupported: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const unsupported = ref(false)
const id = `sf-dialog-${useId()}`
let returnFocus: HTMLElement | null = null
watch([open, dialog], ([value, el]) => {
  if (!el) return
  if (value && !el.open) {
    if (typeof el.showModal !== 'function') { unsupported.value = true; emit('unsupported'); return }
    unsupported.value = false; returnFocus = document.activeElement as HTMLElement | null; el.showModal()
  } else if (!value && el.open) el.close()
  else if (!value) unsupported.value = false
}, { flush: 'post' })
function closed() { open.value = false; if (returnFocus?.isConnected) returnFocus.focus(); returnFocus = null; emit('close') }
const tabControls = 'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]'

function wrapTab(event: KeyboardEvent) {
  const el = dialog.value
  if (!el?.open || event.defaultPrevented || event.key !== 'Tab' || event.ctrlKey || event.metaKey) return

  // Leave intermediate navigation to the browser. Check current slot contents
  // at the boundary so hiding or disabling a control takes effect immediately.
  const controls = Array.from(el.querySelectorAll<HTMLElement>(tabControls))
    .filter(control =>
      control.tabIndex >= 0 &&
      !control.matches(':disabled') &&
      !control.closest('[inert]') &&
      (control.checkVisibility?.({ visibilityProperty: true }) ??
        (control.getClientRects().length > 0 && getComputedStyle(control).visibility === 'visible'))
    )
    .sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity))

  const first = controls[0]
  const last = controls.at(-1)
  const active = el.ownerDocument.activeElement
  const destination = event.shiftKey
    ? active === first && last
    : active === last && first
  if (!destination) return

  event.preventDefault()
  destination.focus()
}

function backdrop(event: MouseEvent) {
  if (event.target !== dialog.value || !dialog.value) return
  const rect = dialog.value.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) open.value = false
}
onBeforeUnmount(() => { if (dialog.value?.open) { dialog.value.close(); if (returnFocus?.isConnected) returnFocus.focus() } })
</script>
<template><dialog ref="dialog" class="sf-dialog" :aria-labelledby="`${id}-title`" :aria-describedby="description ? `${id}-description` : undefined" @keydown="wrapTab" @cancel.prevent="open = false" @close="closed" @click="closeOnBackdrop && backdrop($event)"><div class="sf-dialog__header"><h2 :id="`${id}-title`" class="sf-panel__title">{{ title }}</h2><SfButton class="sf-dialog__close" type="button" variant="secondary" :aria-label="closeLabel" autofocus @click="open = false">×</SfButton></div><p v-if="description" :id="`${id}-description`" class="sf-help">{{ description }}</p><div class="sf-dialog__body"><slot/></div><footer v-if="$slots.footer" class="sf-dialog__footer"><slot name="footer"/></footer></dialog><p v-if="open && unsupported" class="sf-error" role="alert">当前环境不支持原生对话框。请使用支持 HTML dialog 的浏览器。</p></template>
