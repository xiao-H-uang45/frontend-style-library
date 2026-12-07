<script setup lang="ts">
import { computed, useId } from 'vue'

export interface SfInputProps {
  label: string
  id?: string
  name?: string
  help?: string
  error?: string
  disabled?: boolean
  required?: boolean
  placeholder?: string
  type?: 'text' | 'email' | 'password' | 'search'
}

const props = withDefaults(defineProps<SfInputProps>(), {
  type: 'text',
  disabled: false,
  required: false
})

const model = defineModel<string>({ default: '' })

const generatedId = `sf-input-${useId()}`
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
    class="sf-field sf-input-field"
    data-sf-component="input"
    data-sf-part="root"
    :data-sf-state="state"
  >
    <label class="sf-label sf-input__label" data-sf-part="label" :for="inputId">
      <span>{{ label }}</span>
      <span v-if="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="inputId"
      v-model="model"
      class="sf-input"
      data-sf-part="control"
      :data-sf-state="state"
      :name="name"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
    />
    <p v-if="help" :id="`${inputId}-help`" class="sf-help sf-input__help" data-sf-part="help">
      {{ help }}
    </p>
    <p
      v-if="error"
      :id="`${inputId}-error`"
      class="sf-error sf-input__error"
      data-sf-part="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
