<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  size?: 'small' | 'medium' | 'large'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>(), { variant: 'primary', size: 'medium', type: 'button' })
const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template>
  <button class="sf-button" :data-variant="variant" :data-size="size" :type="type" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="!disabled && !loading && emit('click', $event)">
    <span v-if="loading" class="sf-button__busy" aria-hidden="true">…</span><slot/>
  </button>
</template>
