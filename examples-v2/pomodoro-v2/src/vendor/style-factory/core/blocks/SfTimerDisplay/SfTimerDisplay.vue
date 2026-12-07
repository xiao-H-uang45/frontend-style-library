<script setup lang="ts">
import { computed } from 'vue'
import SfButton from '../../components/SfButton/SfButton.vue'

export interface SfTimerDisplayProps {
  remainingSeconds: number
  running?: boolean
  disabled?: boolean
  label?: string
  startLabel?: string
  pauseLabel?: string
  resetLabel?: string
}

const props = withDefaults(defineProps<SfTimerDisplayProps>(), {
  running: false,
  disabled: false,
  label: '专注时间',
  startLabel: '开始专注',
  pauseLabel: '暂停',
  resetLabel: '重置'
})

const emit = defineEmits<{
  start: []
  pause: []
  reset: []
}>()

const safeSeconds = computed(() =>
  Number.isFinite(props.remainingSeconds) ? Math.max(0, Math.ceil(props.remainingSeconds)) : 0
)

const formatted = computed(() => {
  const minutes = Math.floor(safeSeconds.value / 60)
    .toString()
    .padStart(2, '0')
  const seconds = (safeSeconds.value % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
})

const state = computed<'running' | 'paused' | 'completed' | 'disabled'>(() => {
  if (props.disabled) return 'disabled'
  if (props.running) return 'running'
  if (safeSeconds.value === 0) return 'completed'
  return 'paused'
})

function handlePrimaryAction() {
  if (props.disabled) return
  if (props.running) emit('pause')
  else emit('start')
}

function handleReset() {
  if (props.disabled) return
  emit('reset')
}
</script>

<template>
  <section
    class="sf-timer"
    data-sf-component="timer-display"
    data-sf-part="root"
    :data-sf-state="state"
    :aria-label="label"
  >
    <p class="sf-label sf-timer__label" data-sf-part="label">{{ label }}</p>
    <div
      class="sf-timer__digits"
      data-sf-part="digits"
      role="timer"
      aria-live="off"
    >
      {{ formatted }}
    </div>
    <p v-if="$slots.caption" class="sf-help sf-timer__caption" data-sf-part="caption">
      <slot name="caption" />
    </p>
    <div class="sf-timer__actions" data-sf-part="actions">
      <SfButton
        variant="primary"
        :disabled="disabled"
        @click="handlePrimaryAction"
      >
        {{ running ? pauseLabel : startLabel }}
      </SfButton>
      <SfButton
        variant="quiet"
        :disabled="disabled"
        @click="handleReset"
      >
        {{ resetLabel }}
      </SfButton>
    </div>
  </section>
</template>
