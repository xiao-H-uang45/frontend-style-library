<script setup lang="ts">
import { ref, useId, watchPostEffect } from 'vue'
defineProps<{ label: string; disabled?: boolean }>()
const checked = defineModel<boolean>({ default: false })
const indeterminate = defineModel<boolean>('indeterminate', { default: false })
const input = ref<HTMLInputElement | null>(null)
const id = `sf-check-${useId()}`
watchPostEffect(() => { if (input.value) input.value.indeterminate = indeterminate.value })
</script>
<template><label class="sf-checkbox" :for="id" :data-disabled="disabled || undefined"><input :id="id" ref="input" v-model="checked" type="checkbox" :disabled="disabled" :aria-checked="indeterminate ? 'mixed' : undefined" @change="indeterminate = false"><span>{{ label }}</span></label></template>
