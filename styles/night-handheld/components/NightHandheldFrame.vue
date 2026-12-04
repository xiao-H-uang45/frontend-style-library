<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <section class="sf-theme-night-handheld nh-frame" :aria-label="label">
    <div v-if="$slots.marking" class="nh-marking" aria-hidden="true">
      <slot name="marking" />
    </div>
    <div class="nh-screen">
      <slot />
    </div>
    <div v-if="$slots.footer" class="nh-footer" aria-hidden="true">
      <slot name="footer" />
    </div>
  </section>
</template>
