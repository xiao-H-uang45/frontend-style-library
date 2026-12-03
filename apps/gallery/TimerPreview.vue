<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import PixelScene from './PixelScene.vue'
import SfButton from '../../styles/pixel-art/components/SfButton.vue'
const props = defineProps<{ candidate: { id: string; label: string; scene: string }; interactive?: boolean; libraryButtons?: boolean }>()
const running = ref(false)
const mode = ref(0)
const durations = [25 * 60, 5 * 60, 15 * 60]
const remaining = ref(durations[0])
let deadline = 0
const display = computed(() => `${Math.floor(remaining.value / 60).toString().padStart(2, '0')}:${(remaining.value % 60).toString().padStart(2, '0')}`)
const taskDone = ref(false)
function toggle() {
  if (!props.interactive) return
  if (running.value) remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
  else { if (remaining.value === 0) remaining.value = durations[mode.value]; deadline = Date.now() + remaining.value * 1000 }
  running.value = !running.value
}
function reset() { running.value = false; remaining.value = durations[mode.value] }
function setMode(index: number) { mode.value = index; reset() }
const ticker = setInterval(() => {
  if (!running.value) return
  remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
  if (remaining.value === 0) running.value = false
}, 200)
onUnmounted(() => clearInterval(ticker))
</script>

<template>
  <div class="timer-preview" :class="[candidate.id, { expanded: interactive, 'sf-theme-meadow': libraryButtons }]" :data-sf-accent="libraryButtons ? 'tomato' : undefined">
    <div class="preview-heading"><span class="pixel-mark">✦</span><span>{{ candidate.label }}</span><span class="preview-resource">LV. 03</span></div>
    <PixelScene :scene="candidate.scene" />
    <div class="preview-body">
      <div class="preview-modes" aria-label="计时模式">
        <template v-if="interactive"><button v-for="(label, index) in ['专注', '短休息', '长休息']" :key="label" :class="{ current: mode === index }" :aria-pressed="mode === index" @click="setMode(index)">{{ label }}</button></template>
        <template v-else><span class="current">专注</span><span>短休息</span><span>长休息</span></template>
      </div>
      <div class="preview-time" role="timer" aria-label="剩余时间">{{ display }}</div>
      <p class="preview-sub"><slot name="caption" :running="running">{{ running ? '正在专注，让事情慢慢发生' : '今天的第 3 次专注' }}</slot></p>
      <div class="preview-actions" v-if="interactive"><template v-if="libraryButtons"><SfButton @click="toggle">{{ running ? '暂停专注' : '开始专注' }}</SfButton><SfButton variant="quiet" @click="reset">重置</SfButton></template><template v-else><button class="preview-start" @click="toggle">{{ running ? '暂停专注' : '开始专注' }}</button><button class="preview-reset" @click="reset">重置</button></template></div>
      <div class="preview-actions" v-else aria-hidden="true"><span class="preview-start">开始专注</span><span class="preview-reset">重置</span></div>
      <div class="preview-tasks"><div><strong>今日任务</strong><span>1 / 3</span></div><label v-if="interactive"><input type="checkbox" v-model="taskDone"><span :class="{ done: taskDone }"><slot name="task-label">完成一个小目标</slot></span></label><p v-else>□ 完成一个小目标</p></div>
      <div class="preview-footer"><slot name="footer"><span>已专注 <strong>50</strong> 分钟</span><span>资源 <strong>120</strong></span></slot></div>
    </div>
  </div>
</template>
