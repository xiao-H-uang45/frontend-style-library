<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="nh-milestone">
    <span class="nh-milestone-icon" aria-hidden="true">✦</span>
    <div>
      <strong>{{ title }}</strong>
      <p v-if="description">{{ description }}</p>
    </div>
  </div>
</template>
