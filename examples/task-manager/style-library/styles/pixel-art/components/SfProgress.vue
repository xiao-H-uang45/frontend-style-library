<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{ label: string; value?: number; max?: number; showValue?: boolean }>(), { max: 100, showValue: true })
const safeMax = computed(() => Number.isFinite(props.max) && props.max > 0 ? props.max : 100)
const safeValue = computed(() => props.value === undefined ? undefined : Number.isFinite(props.value) ? Math.min(safeMax.value, Math.max(0, props.value)) : 0)
const percentage = computed(() => safeValue.value === undefined ? null : Math.round(safeValue.value / safeMax.value * 100))
</script>
<template><div class="sf-progress"><div class="sf-progress__heading"><span>{{ label }}</span><span v-if="showValue">{{ percentage === null ? '进行中' : `${percentage}%` }}</span></div><progress class="sf-progress__bar" :aria-label="label" :max="safeMax" :value="safeValue"/></div></template>
