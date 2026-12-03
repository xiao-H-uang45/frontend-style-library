<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ label: string; options: { value: string; label: string; disabled?: boolean }[]; disabled?: boolean; error?: string; placeholder?: string }>()
const value = defineModel<string>({ default: '' })
const id = `sf-select-${useId()}`
</script>
<template><div class="sf-field"><label class="sf-label" :for="id">{{ label }}</label><div class="sf-select-wrap"><select :id="id" v-model="value" class="sf-select" :disabled="disabled" :aria-invalid="error ? true : undefined" :aria-describedby="error ? `${id}-error` : undefined"><option v-if="placeholder" value="" disabled>{{ placeholder }}</option><option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option></select><svg class="sf-select-chevron" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></div><p v-if="error" :id="`${id}-error`" class="sf-error" role="alert">{{ error }}</p></div></template>
