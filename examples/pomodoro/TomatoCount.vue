<script setup lang="ts">
defineProps<{ count: number }>()
</script>

<template>
  <span class="pom-tomato-count" role="img" :aria-label="`${count} 颗番茄`">
    <span class="pom-tomato-number" aria-hidden="true">{{ count }}</span>
    <span class="pom-tomato-times" aria-hidden="true">×</span>
    <span class="pom-tomato-icon" aria-hidden="true"></span>
  </span>
</template>
