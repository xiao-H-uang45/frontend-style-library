<script setup lang="ts">
import { computed, useId } from 'vue'

export interface SfSelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SfSelectProps {
  label: string
  options: SfSelectOption[]
  id?: string
  name?: string
  placeholder?: string
  help?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<SfSelectProps>(), {
  disabled: false,
  required: false
})

const value = defineModel<string>({ default: '' })

const generatedId = `sf-select-${useId()}`
const selectId = computed(() => props.id || generatedId)
const describedBy = computed(
  () =>
    [props.help && `${selectId.value}-help`, props.error && `${selectId.value}-error`]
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
    class="sf-field sf-select-field"
    data-sf-component="select"
    data-sf-part="root"
    :data-sf-state="state"
  >
    <label class="sf-label sf-select__label" data-sf-part="label" :for="selectId">
      <span>{{ label }}</span>
      <span v-if="required" aria-hidden="true"> *</span>
    </label>
    <div class="sf-select-wrap" data-sf-part="wrap">
      <select
        :id="selectId"
        v-model="value"
        class="sf-select"
        data-sf-part="control"
        :data-sf-state="state"
        :name="name"
        :disabled="disabled"
        :required="required"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <svg
        class="sf-select-chevron"
        data-sf-part="chevron"
        viewBox="0 0 12 8"
        aria-hidden="true"
      >
        <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" />
      </svg>
    </div>
    <p v-if="help" :id="`${selectId}-help`" class="sf-help sf-select__help" data-sf-part="help">
      {{ help }}
    </p>
    <p
      v-if="error"
      :id="`${selectId}-error`"
      class="sf-error sf-select__error"
      data-sf-part="error"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>
