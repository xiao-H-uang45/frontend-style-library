<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{
  label: string
  id?: string
  name?: string
  help?: string
  error?: string
  min?: string
  max?: string
  required?: boolean
  disabled?: boolean
}>()
const model = defineModel<string>({ required: true })
const generatedId = `sf-date-${useId()}`
const inputId = computed(() => props.id || generatedId)
const describedBy = computed(() => [
  props.help && `${inputId.value}-help`,
  props.error && `${inputId.value}-error`,
].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="sf-field">
    <label class="sf-label" :for="inputId">
      {{ label }}<span v-if="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="inputId"
      v-model="model"
      class="sf-input"
      type="date"
      :name="name"
      :min="min"
      :max="max"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
    >
    <p v-if="help" :id="`${inputId}-help`" class="sf-help">{{ help }}</p>
    <p v-if="error" :id="`${inputId}-error`" class="sf-error" role="alert">{{ error }}</p>
  </div>
</template>
