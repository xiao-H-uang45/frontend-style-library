<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <section class="sf-theme-night-handheld nh-frame" :aria-label="label">
    <div class="nh-marking" aria-hidden="true">
      <slot name="marking"><span>POCKET COLOR</span><span class="nh-power">● ON</span></slot>
    </div>
    <div class="nh-screen">
      <slot />
    </div>
    <div class="nh-footer" aria-hidden="true">
      <slot name="footer">
        <span>READ / SAVE</span>
        <span class="nh-controls">
          <i class="nh-switch"></i><i class="nh-key"></i><i class="nh-key nh-key-alt"></i>
        </span>
      </slot>
    </div>
  </section>
</template>
