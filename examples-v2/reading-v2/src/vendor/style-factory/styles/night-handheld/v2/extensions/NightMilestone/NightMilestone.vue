<script setup lang="ts">
export interface NightMilestoneProps {
  title: string
  description?: string
  icon?: string
  as?: 'div' | 'section' | 'article'
}

withDefaults(defineProps<NightMilestoneProps>(), {
  icon: '✦',
  as: 'div'
})
</script>

<template>
  <component
    :is="as"
    class="sf-night-milestone"
    data-sf-component="night-milestone"
    data-sf-part="root"
    data-sf-state="idle"
  >
    <span class="sf-night-milestone__icon" data-sf-part="icon" aria-hidden="true">
      <slot name="icon">{{ icon }}</slot>
    </span>
    <div class="sf-night-milestone__content" data-sf-part="content">
      <strong class="sf-night-milestone__title" data-sf-part="title">{{ title }}</strong>
      <p
        v-if="description || $slots.default"
        class="sf-night-milestone__description"
        data-sf-part="description"
      >
        <slot>{{ description }}</slot>
      </p>
    </div>
  </component>
</template>
