<script setup lang="ts">
import { computed, useId } from 'vue'
const props = withDefaults(defineProps<{ label: string; id?: string; help?: string; error?: string; disabled?: boolean; required?: boolean; placeholder?: string; type?: 'text' | 'email' | 'password' | 'search' }>(), { type: 'text' })
const model = defineModel<string>({ default: '' })
const generatedId = `sf-input-${useId()}`
const inputId = computed(() => props.id || generatedId)
const describedBy = computed(() => [props.help && `${inputId.value}-help`, props.error && `${inputId.value}-error`].filter(Boolean).join(' ') || undefined)
</script>
<template>
  <div class="sf-field"><label class="sf-label" :for="inputId">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
    <input :id="inputId" v-model="model" class="sf-input" :type="type" :placeholder="placeholder" :disabled="disabled" :required="required" :aria-invalid="error ? true : undefined" :aria-describedby="describedBy">
    <p v-if="help" :id="`${inputId}-help`" class="sf-help">{{ help }}</p><p v-if="error" :id="`${inputId}-error`" class="sf-error" role="alert">{{ error }}</p>
  </div>
</template>
