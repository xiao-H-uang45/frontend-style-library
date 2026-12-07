<script setup lang="ts">
export interface NightHandheldFrameProps {
  label?: string
  brand?: string
  statusText?: string
  footerLabel?: string
  as?: 'section' | 'article' | 'div'
}

withDefaults(defineProps<NightHandheldFrameProps>(), {
  label: '夜读掌机外壳',
  brand: 'POCKET COLOR',
  statusText: '● ON',
  footerLabel: 'READ / SAVE',
  as: 'section'
})
</script>

<template>
  <component
    :is="as"
    class="sf-night-handheld-frame"
    data-sf-component="night-handheld-frame"
    data-sf-part="root"
    :aria-label="label"
  >
    <div class="sf-night-handheld-frame__marking" data-sf-part="marking" aria-hidden="true">
      <slot name="marking">
        <span>{{ brand }}</span>
        <span class="sf-night-handheld-frame__power" data-sf-part="power">{{ statusText }}</span>
      </slot>
    </div>

    <div class="sf-night-handheld-frame__screen" data-sf-part="screen">
      <slot />
    </div>

    <div class="sf-night-handheld-frame__footer" data-sf-part="footer" aria-hidden="true">
      <slot name="footer">
        <span>{{ footerLabel }}</span>
        <span class="sf-night-handheld-frame__controls" data-sf-part="controls">
          <i class="sf-night-handheld-frame__switch" data-sf-part="switch"></i>
          <i class="sf-night-handheld-frame__key" data-sf-part="key" data-sf-variant="primary"></i>
          <i class="sf-night-handheld-frame__key" data-sf-part="key" data-sf-variant="secondary"></i>
        </span>
      </slot>
    </div>
  </component>
</template>
