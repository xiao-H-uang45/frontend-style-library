<script setup lang="ts">
import { computed } from 'vue'
import SfButton from '../components/SfButton.vue'
const props = withDefaults(defineProps<{ remainingSeconds: number; running?: boolean; disabled?: boolean; label?: string; startLabel?: string }>(), { label: '专注时间', startLabel: '开始专注' })
const emit = defineEmits<{ start: []; pause: []; reset: [] }>()
const safe = computed(() => Number.isFinite(props.remainingSeconds) ? Math.max(0, Math.ceil(props.remainingSeconds)) : 0)
const display = computed(() => `${Math.floor(safe.value / 60).toString().padStart(2, '0')}:${(safe.value % 60).toString().padStart(2, '0')}`)
</script>
<template><section class="sf-timer" :aria-label="label"><p class="sf-label">{{ label }}</p><div class="sf-timer__digits" role="timer" aria-live="off">{{ display }}</div><p v-if="$slots.caption" class="sf-help"><slot name="caption"/></p><div class="sf-timer__actions"><SfButton :disabled="disabled" @click="running ? emit('pause') : emit('start')">{{ running ? '暂停' : startLabel }}</SfButton><SfButton variant="quiet" :disabled="disabled" @click="emit('reset')">重置</SfButton></div></section></template>
