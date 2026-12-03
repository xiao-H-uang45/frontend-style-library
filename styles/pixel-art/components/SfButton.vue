<script setup lang="ts">
import type { ButtonHTMLAttributes } from 'vue'
// Preserve native fallthrough at runtime while exposing its type contract.
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  size?: 'small' | 'medium' | 'large'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}
withDefaults(defineProps<Props>(), { variant: 'primary', size: 'medium', type: 'button' })
const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template>
  <button class="sf-button" :data-variant="variant" :data-size="size" :type="type" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="!disabled && !loading && emit('click', $event)">
    <span v-if="loading" class="sf-button__busy" aria-hidden="true">…</span><slot/>
  </button>
</template>
