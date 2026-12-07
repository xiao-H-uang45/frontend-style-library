<script setup lang="ts">
import { computed, useId } from 'vue'

export interface SfDateInputProps {
  label: string
  id?: string
  name?: string
  min?: string
  max?: string
  help?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<SfDateInputProps>(), {
  disabled: false,
  required: false
})

const model = defineModel<string>({ default: '' })

const generatedId = `sf-date-${useId()}`
const inputId = computed(() => props.id || generatedId)
const describedBy = computed(
  () =>
    [props.help && `${inputId.value}-help`, props.error && `${inputId.value}-error`]
      .filter(Boolean)
      .join(' ') || undefined
)

const state = computed<'idle' | 'invalid' | 'disabled'>(() => {
  if (props.disabled) return 'disabled'
  if (props.error) return 'invalid'
  return 'idle'
})
</script>

<template>
  <div
    class="sf-field sf-date-input-field"
    data-sf-component="date-input"
    data-sf-part="root"
    :data-sf-state="state"
  >
    <label class="sf-label sf-date-input__label" data-sf-part="label" :for="inputId">
      <span>{{ label }}</span>
      <span v-if="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="inputId"
      v-model="model"
      class="sf-input sf-date-input"
      data-sf-part="control"
      :data-sf-state="state"
      type="date"
      :name="name"
      :min="min"
      :max="max"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
    />
    <p v-if="help" :id="`${inputId}-help`" class="sf-help sf-date-input__help" data-sf-part="help">
      {{ help }}
    </p>
    <p
      v-if="error"
      :id="`${inputId}-error`"
      class="sf-error sf-date-input__error"
      data-sf-part="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
