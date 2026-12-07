<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue'

export interface SfCheckboxProps {
  label: string
  id?: string
  name?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<SfCheckboxProps>(), {
  disabled: false
})

const checked = defineModel<boolean>({ default: false })
const indeterminate = defineModel<boolean>('indeterminate', { default: false })

const inputEl = ref<HTMLInputElement | null>(null)
const generatedId = `sf-check-${useId()}`
const checkboxId = computed(() => props.id || generatedId)

const state = computed<'checked' | 'unchecked' | 'indeterminate' | 'disabled'>(() => {
  if (props.disabled) return 'disabled'
  if (indeterminate.value) return 'indeterminate'
  return checked.value ? 'checked' : 'unchecked'
})

watchPostEffect(() => {
  if (inputEl.value) {
    inputEl.value.indeterminate = indeterminate.value
  }
})

function handleChange() {
  if (indeterminate.value) {
    indeterminate.value = false
  }
}
</script>

<template>
  <label
    class="sf-checkbox"
    data-sf-component="checkbox"
    data-sf-part="root"
    :data-sf-state="state"
    :data-disabled="disabled || undefined"
    :for="checkboxId"
  >
    <input
      :id="checkboxId"
      ref="inputEl"
      v-model="checked"
      class="sf-checkbox__control"
      data-sf-part="control"
      :data-sf-state="state"
      type="checkbox"
      :name="name"
      :disabled="disabled"
      :aria-checked="indeterminate ? 'mixed' : undefined"
      @change="handleChange"
    />
    <span class="sf-checkbox__label" data-sf-part="label">{{ label }}</span>
  </label>
</template>
