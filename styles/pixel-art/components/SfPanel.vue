<script setup lang="ts">
import { useId } from 'vue'
withDefaults(defineProps<{ title?: string; as?: 'section' | 'article' | 'div' }>(), { as: 'section' })
const headingId = `sf-panel-${useId()}`
</script>
<template>
  <component :is="as" class="sf-panel" :aria-labelledby="title ? headingId : undefined">
    <header v-if="title || $slots.actions" class="sf-panel__header"><h2 v-if="title" :id="headingId" class="sf-panel__title">{{ title }}</h2><div v-if="$slots.actions" class="sf-panel__actions"><slot name="actions"/></div></header>
    <div class="sf-panel__body"><slot/></div><footer v-if="$slots.footer" class="sf-panel__footer"><slot name="footer"/></footer>
  </component>
</template>
