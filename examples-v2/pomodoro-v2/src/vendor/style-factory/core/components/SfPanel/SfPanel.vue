<script setup lang="ts">
import { useId } from 'vue'

export interface SfPanelProps {
  title?: string
  as?: 'section' | 'article' | 'div'
}

withDefaults(defineProps<SfPanelProps>(), {
  as: 'section'
})

const headingId = `sf-panel-${useId()}`
</script>

<template>
  <component
    :is="as"
    class="sf-panel"
    data-sf-component="panel"
    data-sf-part="root"
    :aria-labelledby="title ? headingId : undefined"
  >
    <header v-if="title || $slots.actions" class="sf-panel__header" data-sf-part="header">
      <h2 v-if="title" :id="headingId" class="sf-panel__title" data-sf-part="title">{{ title }}</h2>
      <div v-if="$slots.actions" class="sf-panel__actions" data-sf-part="actions">
        <slot name="actions" />
      </div>
    </header>
    <div class="sf-panel__body" data-sf-part="body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="sf-panel__footer" data-sf-part="footer">
      <slot name="footer" />
    </footer>
  </component>
</template>
