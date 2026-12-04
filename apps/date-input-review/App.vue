<script setup lang="ts">
import { ref } from 'vue'
import SfDateInput from '../../styles/pixel-art/candidates/SfDateInput.vue'
import SfInput from '../../styles/pixel-art/components/SfInput.vue'
import SfButton from '../../styles/pixel-art/components/SfButton.vue'
import SfPanel from '../../styles/pixel-art/components/SfPanel.vue'

const minimum = '2026-12-01'
const maximum = '2026-12-31'
const requiredDate = ref('')
const optionalDate = ref('2026-12-04')
const disabledDate = ref('2026-12-08')
const textExample = ref('复习第三章')
const error = ref('')
const saved = ref('')

function validate(event: Event) {
  const form = event.currentTarget as HTMLFormElement
  const input = form.elements.namedItem('due') as HTMLInputElement
  const { validity } = input

  if (validity.badInput) error.value = '请填写完整且有效的日期。'
  else if (validity.valueMissing) error.value = '请选择到期日期。'
  else if (validity.rangeUnderflow || validity.rangeOverflow) error.value = '请选择 2026 年 12 月内的日期。'
  else error.value = ''

  saved.value = error.value ? '' : input.value
  if (error.value) input.focus()
}
</script>

<template>
  <main>
    <header>
      <p class="sf-help">MEADOW / P10</p>
      <h1>日期输入审核</h1>
      <p>试选一个日期、清空选填项，或用空日期提交。日历与日期显示跟随当前浏览器。</p>
    </header>

    <div class="review-grid">
      <SfPanel title="必填与日期范围">
        <form novalidate @submit.prevent="validate">
          <SfDateInput
            v-model="requiredDate"
            label="到期日期"
            name="due"
            :min="minimum"
            :max="maximum"
            :error="error"
            help="可选范围为 2026 年 12 月 1 日至 31 日。"
            required
            @update:model-value="error = ''; saved = ''"
          />
          <div class="review-actions">
            <SfButton type="submit">验证日期</SfButton>
            <SfButton variant="secondary" @click="requiredDate = ''; error = ''; saved = ''">清空</SfButton>
          </div>
          <p v-if="saved" class="sf-help" role="status">已验证日期 {{ saved }}</p>
        </form>
      </SfPanel>
      <SfPanel title="选填、禁用与文本框对照">
        <div class="review-stack">
          <SfInput v-model="textExample" label="任务名称" />
          <SfDateInput v-model="optionalDate" label="提醒日期（选填）" />
          <div class="review-actions">
            <SfButton variant="secondary" :disabled="!optionalDate" @click="optionalDate = ''">清空提醒日期</SfButton>
            <p class="sf-help" aria-live="polite">{{ optionalDate || '未设提醒日期' }}</p>
          </div>
          <SfDateInput v-model="disabledDate" label="归档日期" disabled />
        </div>
      </SfPanel>
    </div>
  </main>
</template>

<style>
body { margin: 0; }
main {
  max-width: var(--sf-layout-max-width);
  margin-inline: auto;
  padding: var(--sf-space-5);
}
main > header { margin-block-end: var(--sf-space-6); }
h1 { margin-block: var(--sf-space-2); }
.review-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--sf-control-height) * 7)), 1fr));
  gap: var(--sf-space-5);
  align-items: start;
}
.review-stack, form { display: grid; gap: var(--sf-space-4); }
.review-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sf-space-3); }
</style>
