<script setup lang="ts">
import { computed, useId } from 'vue'

export interface SfProgressProps {
  label: string
  value?: number
  max?: number
  showValue?: boolean
  indeterminateLabel?: string
}

const props = withDefaults(defineProps<SfProgressProps>(), {
  max: 100,
  showValue: true,
  indeterminateLabel: '进行中'
})

const labelId = `sf-progress-label-${useId()}`

const safeMax = computed(() => (Number.isFinite(props.max) && props.max > 0 ? props.max : 100))

const isIndeterminate = computed(() => props.value === undefined)

const safeValue = computed<number | undefined>(() => {
  if (props.value === undefined) return undefined
  if (!Number.isFinite(props.value)) return 0
  return Math.min(safeMax.value, Math.max(0, props.value))
})

const ratioPercent = computed<number | null>(() =>
  safeValue.value === undefined ? null : (safeValue.value / safeMax.value) * 100
)

const displayPercentage = computed<number | null>(() =>
  ratioPercent.value === null ? null : Math.round(ratioPercent.value)
)

const valueText = computed(() =>
  displayPercentage.value === null ? props.indeterminateLabel : `${displayPercentage.value}%`
)

const state = computed<'idle' | 'loading' | 'completed'>(() => {
  if (isIndeterminate.value) return 'loading'
  if (safeValue.value !== undefined && safeValue.value >= safeMax.value) return 'completed'
  return 'idle'
})

const fillStyle = computed<Record<string, string> | undefined>(() =>
  ratioPercent.value === null ? undefined : { width: `${ratioPercent.value}%` }
)
</script>

<template>
  <div
    class="sf-progress"
    data-sf-component="progress"
    data-sf-part="root"
    :data-sf-state="state"
  >
    <div class="sf-progress__header" data-sf-part="header">
      <span :id="labelId" class="sf-progress__label" data-sf-part="label">{{ label }}</span>
      <span v-if="showValue" class="sf-progress__value" data-sf-part="value">{{ valueText }}</span>
    </div>
    <div
      class="sf-progress__track"
      data-sf-part="track"
      :data-sf-state="state"
      role="progressbar"
      :aria-labelledby="labelId"
      :aria-valuemin="0"
      :aria-valuemax="safeMax"
      :aria-valuenow="safeValue"
      :aria-valuetext="valueText"
    >
      <span
        class="sf-progress__fill"
        data-sf-part="fill"
        :data-sf-state="state"
        :style="fillStyle"
      />
    </div>
  </div>
</template>
