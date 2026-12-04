<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { NightHandheldFrame, NightMilestone } from '../../styles/night-handheld/entry'
import { SfButton, SfInput, SfProgress, SfSelect } from '../../styles/pixel-art/index'
import {
  activityName, DAILY_GOAL, loadTraining, localDay, MAX_DURATION, PLAN, saveTraining, STORAGE_PREFIX,
  summarizeTraining, validateTraining, type TrainingEntry, type TrainingErrors,
} from './training'

const dateFormatter = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })
const day = ref(localDay(new Date()))
const dateLabel = computed(() => dateFormatter.format(new Date(`${day.value}T12:00:00`)))
const entries = ref<TrainingEntry[]>([])
const summary = computed(() => summarizeTraining(entries.value))
const activity = ref('')
const duration = ref('')
const errors = ref<TrainingErrors>({})
const storageError = ref('')
const activityField = ref<HTMLElement>()
const savedMessage = ref('')

function refreshDay() {
  const today = localDay(new Date())
  if (today !== day.value) {
    entries.value = []
    savedMessage.value = ''
  }
  day.value = today

  try {
    entries.value = loadTraining(window.localStorage, today)
    storageError.value = ''
  } catch {
    storageError.value = '暂时无法读取本机训练记录。'
  }
}

function handleStorage(event: StorageEvent) {
  if (event.key === null || event.key === STORAGE_PREFIX + localDay(new Date())) refreshDay()
}

let dayChangeTimer: number | undefined
function watchDateChange() {
  if (dayChangeTimer !== undefined) window.clearTimeout(dayChangeTimer)
  refreshDay()
  const nextDay = new Date()
  nextDay.setHours(24, 0, 0, 0)
  dayChangeTimer = window.setTimeout(watchDateChange, nextDay.getTime() - Date.now())
}

onMounted(() => {
  watchDateChange()
  window.addEventListener('focus', watchDateChange)
  window.addEventListener('storage', handleStorage)
})
onUnmounted(() => {
  if (dayChangeTimer !== undefined) window.clearTimeout(dayChangeTimer)
  window.removeEventListener('focus', watchDateChange)
  window.removeEventListener('storage', handleStorage)
})

async function addTraining() {
  savedMessage.value = ''
  const result = validateTraining(activity.value, duration.value)
  if (result.errors) {
    errors.value = result.errors
    await nextTick()
    if (errors.value.activity) {
      activityField.value?.querySelector('select')?.focus()
    } else {
      document.getElementById('training-minutes')?.focus()
    }
    return
  }

  errors.value = {}
  const today = localDay(new Date())
  if (today !== day.value) refreshDay()
  try {
    entries.value = saveTraining(window.localStorage, today, result.entry)
    storageError.value = ''
    duration.value = ''
    savedMessage.value = `已记录${activityName(result.entry.activity)} ${result.entry.minutes} 分钟。`
  } catch {
    storageError.value = '本机存储暂不可用。训练尚未保存，请重试。'
  }
}
</script>

<template>
  <main class="training-page sf-theme-night-handheld">
    <NightHandheldFrame label="训练记录掌机">
      <template #marking>
        <span>EVENING TRAINING</span>
        <span class="console-dots">● ● ●</span>
      </template>

      <div class="training-screen">
        <header>
          <p class="training-date">{{ dateLabel }}</p>
          <h1>晚间运动训练记录</h1>
        </header>

        <div class="training-scene" aria-hidden="true">
          <span class="scene-moon"></span>
          <span class="scene-star scene-star-left">✦</span>
          <span class="scene-star scene-star-right">✦</span>
          <span class="scene-hills"></span>
          <span class="scene-track"></span>
        </div>

        <section aria-label="今日目标" class="training-progress">
          <SfProgress
            :label="`今日训练 · ${summary.total} / ${DAILY_GOAL} 分钟`"
            :value="summary.total"
            :max="DAILY_GOAL"
          />
          <p v-if="summary.remaining" class="training-note">距离达标还差 {{ summary.remaining }} 分钟</p>
          <p v-else class="training-note">今日目标已达成</p>
        </section>

        <form class="training-form" novalidate @submit.prevent="addTraining">
          <div ref="activityField" class="training-fields">
            <SfSelect
              v-model="activity"
              label="今日训练计划"
              placeholder="请选择训练项目"
              :options="PLAN"
              :error="errors.activity"
              @update:model-value="errors.activity = undefined"
            />
            <SfInput
              id="training-minutes"
              v-model="duration"
              label="完成分钟"
              :placeholder="`1–${MAX_DURATION}`"
              :error="errors.minutes"
              @update:model-value="errors.minutes = undefined"
            />
          </div>
          <SfButton type="submit">记录训练</SfButton>
          <p v-if="storageError" class="storage-error" role="alert">{{ storageError }}</p>
        </form>

        <div role="status" class="training-status">
          <span v-if="savedMessage" class="training-announcement">{{ savedMessage }}</span>
          <NightMilestone
            v-if="summary.reached"
            title="达成今日训练目标"
            :description="`已完成 ${summary.total} 分钟训练。`"
          />
        </div>

        <section class="training-log" aria-labelledby="training-log-title">
          <h2 id="training-log-title">今日记录</h2>
          <p v-if="!entries.length" class="training-note">今天还没有训练记录。</p>
          <ul v-else>
            <li v-for="(entry, index) in entries" :key="index">
              <span>{{ activityName(entry.activity) }}</span>
              <span>{{ entry.minutes }} 分钟</span>
            </li>
          </ul>
        </section>
      </div>

      <template #footer>
        <span>NIGHT HANDHELD</span>
        <span aria-hidden="true">▰ ▰ ▰</span>
      </template>
    </NightHandheldFrame>
  </main>
</template>

<style src="./training.css"></style>
