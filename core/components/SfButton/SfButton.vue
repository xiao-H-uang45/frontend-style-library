<script setup lang="ts">
import { computed, type ButtonHTMLAttributes } from 'vue'

export interface SfButtonProps extends /* @vue-ignore */ ButtonHTMLAttributes {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  size?: 'small' | 'medium' | 'large'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<SfButtonProps>(), {
  variant: 'primary',
  size: 'medium',
  type: 'button',
  disabled: false,
  loading: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const state = computed<'idle' | 'loading' | 'disabled'>(() => {
  if (props.loading) return 'loading'
  if (props.disabled) return 'disabled'
  return 'idle'
})

function handleClick(event: MouseEvent) {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <button
    class="sf-button"
    data-sf-component="button"
    data-sf-part="root"
    :data-sf-variant="variant"
    :data-sf-size="size"
    :data-sf-state="state"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    @click="handleClick"
  >
    <span v-if="loading" class="sf-button__busy" data-sf-part="busy" aria-hidden="true">…</span>
    <span class="sf-button__label" data-sf-part="label"><slot /></span>
  </button>
</template>
