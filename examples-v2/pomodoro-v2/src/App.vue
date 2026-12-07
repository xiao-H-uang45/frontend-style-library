<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  SfButton,
  SfCheckbox,
  SfDateInput,
  SfDialog,
  SfInput,
  SfPanel,
  SfProgress,
  SfSelect,
  SfTabs,
  SfTimerDisplay
} from './vendor/style-factory/index.ts'
import {
  CATEGORY_OPTIONS,
  countTodayCompleted,
  createCompletedRecord,
  DEFAULT_TODAY,
  DEMO_QUICK_SECONDS,
  DURATION_OPTIONS,
  FILTER_CATEGORY_OPTIONS,
  filterPomodoroRecords,
  getCategoryLabel,
  loadPomodoroState,
  normalizeFilterCategory,
  normalizeFocusCategory,
  savePomodoroState,
  SHORT_BREAK_SECONDS,
  summarizeRecords,
  validateSettingsDraft,
  type PomodoroState
} from './logic.ts'

const storage = typeof window !== 'undefined' ? window.localStorage : null
const state = ref<PomodoroState>(loadPomodoroState(storage))

const activeTab = ref<string>('focus')
const phase = ref<'focus' | 'break'>('focus')
const demoQuickMode = ref<boolean>(false)
const remainingSeconds = ref<number>(state.value.settings.focusMinutes * 60)
const running = ref<boolean>(false)
const statusMessage = ref<string>('已就绪：可直接开始 25 分钟标准专注，或切换 5 秒演示样例验证自动记账。')

let timerHandle: ReturnType<typeof setInterval> | null = null

const filter = reactive<{
  startDate: string
  endDate: string
  category: string
}>({
  startDate: '2026-12-05',
  endDate: DEFAULT_TODAY,
  category: 'all'
})

const settingsOpen = ref<boolean>(false)
const settingsError = ref<string>('')
const draft = reactive({
  taskName: state.value.settings.taskName,
  category: state.value.settings.category as string,
  focusMinutes: String(state.value.settings.focusMinutes),
  autoStartBreak: state.value.settings.autoStartBreak
})

const tabItems = [
  { value: 'focus', label: '当前专注' },
  { value: 'sync-locked', label: '云端协作（未启用）', disabled: true },
  { value: 'review', label: '复盘筛选' },
  { value: 'guide', label: '专注说明' }
]

const todayCompleted = computed(() => countTodayCompleted(state.value.records, DEFAULT_TODAY))
const dailyGoal = computed(() => state.value.settings.dailyGoal)
const filteredRecords = computed(() =>
  filterPomodoroRecords(state.value.records, {
    startDate: filter.startDate,
    endDate: filter.endDate,
    category: normalizeFilterCategory(filter.category)
  })
)
const filteredSummary = computed(() => summarizeRecords(filteredRecords.value))
const totalSummary = computed(() => summarizeRecords(state.value.records))

const timerLabel = computed(() =>
  phase.value === 'focus'
    ? `当前专注 · ${getCategoryLabel(state.value.settings.category)}`
    : '短休恢复 · 5 分钟'
)

watch(
  state,
  next => {
    savePomodoroState(next, storage)
  },
  { deep: true }
)

function clearTimerInterval() {
  if (timerHandle !== null) {
    clearInterval(timerHandle)
    timerHandle = null
  }
}

function handleTick() {
  if (remainingSeconds.value > 1) {
    remainingSeconds.value -= 1
    return
  }
  remainingSeconds.value = 0
  running.value = false
  clearTimerInterval()

  if (phase.value === 'focus') {
    const newRecord = createCompletedRecord(state.value.settings, {
      date: DEFAULT_TODAY,
      durationMinutes: demoQuickMode.value ? 1 : state.value.settings.focusMinutes
    })
    state.value.records = [newRecord, ...state.value.records]
    if (state.value.settings.autoStartBreak) {
      phase.value = 'break'
      remainingSeconds.value = SHORT_BREAK_SECONDS
      statusMessage.value = `已完成 1 颗番茄并计入今日记录（${newRecord.taskName}），已自动切换至 5 分钟短休。`
    } else {
      statusMessage.value = `已完成 1 颗番茄并计入今日记录（${newRecord.taskName}）。`
    }
  } else {
    phase.value = 'focus'
    demoQuickMode.value = false
    remainingSeconds.value = state.value.settings.focusMinutes * 60
    statusMessage.value = '短休结束，已恢复至下一轮专注倒计时。'
  }
}

function handleStart() {
  if (running.value) return
  if (remainingSeconds.value <= 0) {
    remainingSeconds.value = phase.value === 'focus'
      ? (demoQuickMode.value ? DEMO_QUICK_SECONDS : state.value.settings.focusMinutes * 60)
      : SHORT_BREAK_SECONDS
  }
  running.value = true
  statusMessage.value = phase.value === 'focus'
    ? `专注进行中：「${state.value.settings.taskName}」`
    : '短休进行中：离开屏幕放松眼睛'
  clearTimerInterval()
  timerHandle = setInterval(handleTick, 1000)
}

function handlePause() {
  if (!running.value) return
  running.value = false
  clearTimerInterval()
  statusMessage.value = '计时已暂停，可随时继续或重置。'
}

function handleReset() {
  running.value = false
  clearTimerInterval()
  phase.value = 'focus'
  remainingSeconds.value = demoQuickMode.value
    ? DEMO_QUICK_SECONDS
    : state.value.settings.focusMinutes * 60
  statusMessage.value = demoQuickMode.value
    ? '已重置为 5 秒演示样例，点击「开始专注」体验自动完成记账。'
    : `已重置为 ${state.value.settings.focusMinutes} 分钟标准专注。`
}

function switchToDemo5s() {
  running.value = false
  clearTimerInterval()
  phase.value = 'focus'
  demoQuickMode.value = true
  remainingSeconds.value = DEMO_QUICK_SECONDS
  statusMessage.value = '已切换至 5 秒演示样例（00:05），启动后归零将自动计入今日番茄记录。'
}

function switchToStandard25m() {
  running.value = false
  clearTimerInterval()
  phase.value = 'focus'
  demoQuickMode.value = false
  state.value.settings.focusMinutes = 25
  remainingSeconds.value = 25 * 60
  statusMessage.value = '已恢复标准 25 分钟番茄倒计时（25:00）。'
}

function openSettingsDialog() {
  draft.taskName = state.value.settings.taskName
  draft.category = state.value.settings.category
  draft.focusMinutes = String(state.value.settings.focusMinutes)
  draft.autoStartBreak = state.value.settings.autoStartBreak
  settingsError.value = ''
  settingsOpen.value = true
}

function handleSaveSettings() {
  const minutes = Number(draft.focusMinutes) || 25
  const check = validateSettingsDraft({ taskName: draft.taskName, focusMinutes: minutes })
  if (!check.ok) {
    settingsError.value = check.taskNameError ?? '请检查设置内容'
    return
  }
  state.value.settings.taskName = draft.taskName.trim()
  state.value.settings.category = normalizeFocusCategory(draft.category)
  state.value.settings.focusMinutes = minutes
  state.value.settings.autoStartBreak = draft.autoStartBreak

  if (!running.value && phase.value === 'focus') {
    demoQuickMode.value = false
    remainingSeconds.value = minutes * 60
  }
  settingsError.value = ''
  settingsOpen.value = false
  statusMessage.value = `设置已保存：当前任务「${state.value.settings.taskName}」，专注时长 ${minutes} 分钟。`
}

function resetReviewFilters() {
  filter.startDate = '2026-12-05'
  filter.endDate = DEFAULT_TODAY
  filter.category = 'all'
}

onBeforeUnmount(() => {
  clearTimerInterval()
})
</script>

<template>
  <main class="pomo-shell" data-app="pomodoro-v2">
    <header class="pomo-header">
      <div class="pomo-brand">
        <svg
          class="pomo-tomato-mark"
          viewBox="0 0 16 16"
          aria-hidden="true"
          shape-rendering="crispEdges"
        >
          <rect x="6" y="1" width="4" height="2" style="fill: var(--sf-art-leaf)" />
          <rect x="4" y="3" width="8" height="2" style="fill: var(--sf-art-leaf-light)" />
          <rect x="3" y="5" width="10" height="8" style="fill: var(--sf-art-fruit)" />
          <rect x="2" y="6" width="12" height="6" style="fill: var(--sf-art-fruit)" />
          <rect x="4" y="6" width="3" height="2" style="fill: var(--sf-art-fruit-highlight)" />
          <rect x="4" y="13" width="8" height="2" style="fill: var(--sf-art-outline)" />
        </svg>
        <div class="pomo-brand__text">
          <h1 class="pomo-title">田园番茄专注与复盘</h1>
          <p class="pomo-subtitle">
            Frontend Style Factory V2 实证业务 A · <code>pixel-art</code>（<code>tomato</code> 强调 + FusionPixel 像素数字）
          </p>
        </div>
      </div>

      <div class="pomo-header__actions">
        <span class="pomo-pill" data-pomo-today-pill>今日 {{ todayCompleted }} / {{ dailyGoal }} 颗</span>
        <SfButton
          variant="secondary"
          size="medium"
          data-pomo-open-settings
          @click="openSettingsDialog"
        >
          计时设置
        </SfButton>
      </div>
    </header>

    <SfTabs
      v-model="activeTab"
      label="番茄专注视图切换"
      :items="tabItems"
      data-pomo-tabs
    >
      <template #focus>
        <div class="pomo-grid">
          <SfPanel :title="`专注计时 · ${state.settings.taskName}`" data-pomo-main-panel>
            <template #actions>
              <span class="pomo-pill">{{ phase === 'focus' ? '专注阶段' : '短休阶段' }}</span>
            </template>

            <div class="pomo-stack">
              <SfTimerDisplay
                :remaining-seconds="remainingSeconds"
                :running="running"
                :label="timerLabel"
                start-label="开始专注"
                pause-label="暂停"
                reset-label="重置"
                data-pomo-timer
                @start="handleStart"
                @pause="handlePause"
                @reset="handleReset"
              >
                <template #caption>
                  当前任务：{{ state.settings.taskName }}（{{ state.settings.autoStartBreak ? '完成后自动进入短休' : '完成后手动继续' }}）
                </template>
              </SfTimerDisplay>

              <div class="pomo-preset-bar">
                <div class="pomo-preset-group">
                  <SfButton
                    variant="secondary"
                    size="small"
                    data-pomo-preset-5s
                    @click="switchToDemo5s"
                  >
                    5 秒演示样例
                  </SfButton>
                  <SfButton
                    variant="quiet"
                    size="small"
                    data-pomo-preset-25m
                    @click="switchToStandard25m"
                  >
                    标准 25 分钟
                  </SfButton>
                </div>
                <SfButton
                  variant="quiet"
                  size="small"
                  @click="activeTab = 'review'"
                >
                  查看复盘记录
                </SfButton>
              </div>

              <p class="pomo-notice" role="status" aria-live="polite" data-pomo-status>
                {{ statusMessage }}
              </p>
            </div>
          </SfPanel>

          <div class="pomo-stack">
            <SfPanel title="今日目标进度" data-pomo-progress-panel>
              <div class="pomo-stack">
                <SfProgress
                  :label="`今日专注目标（${todayCompleted} / ${dailyGoal} 颗）`"
                  :value="todayCompleted"
                  :max="dailyGoal"
                  data-pomo-progress
                />

                <div class="pomo-stats-grid">
                  <div class="pomo-stat-card">
                    <span class="pomo-stat-label">今日完成</span>
                    <strong class="pomo-stat-value" data-pomo-today-count>{{ todayCompleted }}</strong>
                  </div>
                  <div class="pomo-stat-card">
                    <span class="pomo-stat-label">累计颗数</span>
                    <strong class="pomo-stat-value" data-pomo-total-count>{{ totalSummary.count }}</strong>
                  </div>
                  <div class="pomo-stat-card">
                    <span class="pomo-stat-label">累计分钟</span>
                    <strong class="pomo-stat-value">{{ totalSummary.totalMinutes }}</strong>
                  </div>
                </div>
              </div>
            </SfPanel>

            <SfPanel title="最近完成记录">
              <ul class="pomo-record-list">
                <li
                  v-for="item in state.records.slice(0, 3)"
                  :key="item.id"
                  class="pomo-record-item"
                >
                  <div class="pomo-record-main">
                    <span class="pomo-record-title">{{ item.taskName }}</span>
                    <span class="pomo-record-meta">
                      {{ item.date }} {{ item.completedAt }} · {{ getCategoryLabel(item.category) }}
                    </span>
                  </div>
                  <span class="pomo-record-badge">{{ item.durationMinutes }} 分钟</span>
                </li>
              </ul>
            </SfPanel>
          </div>
        </div>
      </template>

      <template #review>
        <SfPanel title="番茄复盘筛选" data-pomo-review-panel>
          <template #actions>
            <SfButton variant="quiet" size="small" data-pomo-reset-filter @click="resetReviewFilters">
              重置筛选
            </SfButton>
          </template>

          <div class="pomo-stack">
            <div class="pomo-filter-grid">
              <SfDateInput
                v-model="filter.startDate"
                label="开始日期"
                min="2026-01-01"
                max="2027-12-31"
                data-pomo-filter-start
              />
              <SfDateInput
                v-model="filter.endDate"
                label="结束日期"
                min="2026-01-01"
                max="2027-12-31"
                data-pomo-filter-end
              />
              <SfSelect
                v-model="filter.category"
                label="专注类型"
                :options="FILTER_CATEGORY_OPTIONS"
                data-pomo-filter-category
              />
            </div>

            <div class="pomo-filter-bar">
              <span class="pomo-pill" data-pomo-filter-summary>
                命中 {{ filteredSummary.count }} 条记录 · 共 {{ filteredSummary.totalMinutes }} 分钟
              </span>
              <span class="pomo-subtitle">起止日期均按闭区间包含计算</span>
            </div>

            <ul v-if="filteredRecords.length > 0" class="pomo-record-list" data-pomo-review-list>
              <li
                v-for="item in filteredRecords"
                :key="item.id"
                class="pomo-record-item"
              >
                <div class="pomo-record-main">
                  <span class="pomo-record-title">{{ item.taskName }}</span>
                  <span class="pomo-record-meta">
                    {{ item.date }} {{ item.completedAt }} · {{ getCategoryLabel(item.category) }}
                  </span>
                </div>
                <span class="pomo-record-badge">{{ item.durationMinutes }} 分钟</span>
              </li>
            </ul>
            <p v-else class="pomo-empty" data-pomo-review-empty>
              当前日期与类型条件下暂无番茄记录，可放宽日期范围或返回「当前专注」完成一轮。
            </p>
          </div>
        </SfPanel>
      </template>

      <template #guide>
        <SfPanel title="专注说明与 V2 消费边界">
          <ol class="pomo-guide-list">
            <li>本应用全部 10 件 UI 组件均由 <code>factory/sync-consumer.mjs init</code> 同步至只读目录 <code>src/vendor/style-factory</code>，未做任何手工修改。</li>
            <li>所有计时器 <code>setInterval</code>、<code>localStorage</code> 持久化与日期筛选逻辑完全留在应用层 <code>src/logic.ts</code> 与 <code>src/App.vue</code>。</li>
            <li>即便启用了 <code>data-sf-accent="tomato"</code> 番茄红业务强调色，倒计时数字仍受保护锁定为蓝灰 <code>#4c657b</code>，进度条仍锁定为青绿 <code>#577f78</code>。</li>
            <li>上方标签栏包含 1 个禁用项「云端协作（未启用）」，使用键盘左右方向键可验证自动跳过禁用项与循环聚焦。</li>
          </ol>
        </SfPanel>
      </template>
    </SfTabs>

    <SfDialog
      v-model:open="settingsOpen"
      title="计时设置"
      description="配置当前专注任务名、专注时长与休息切换策略；修改立即持久化到本地存储。"
      :close-on-backdrop="true"
    >
      <div class="pomo-dialog-form" data-pomo-dialog-form>
        <SfInput
          v-model="draft.taskName"
          label="当前专注任务"
          placeholder="请输入至少 2 个字的任务名称"
          :error="settingsError || undefined"
          required
          data-pomo-input-task
        />
        <SfSelect
          v-model="draft.category"
          label="专注类型"
          :options="CATEGORY_OPTIONS"
          data-pomo-select-category
        />
        <SfSelect
          v-model="draft.focusMinutes"
          label="专注时长"
          :options="DURATION_OPTIONS"
          data-pomo-select-duration
        />
        <SfCheckbox
          v-model="draft.autoStartBreak"
          label="专注归零后自动切入 5 分钟短休"
          data-pomo-checkbox-autobreak
        />
      </div>

      <template #footer>
        <SfButton variant="secondary" data-pomo-dialog-cancel @click="settingsOpen = false">
          取消
        </SfButton>
        <SfButton variant="primary" data-pomo-dialog-save @click="handleSaveSettings">
          保存设置
        </SfButton>
      </template>
    </SfDialog>

    <footer class="pomo-footer-note">
      <span>只读同步目录：src/vendor/style-factory（style-lock.json 零篡改校验 · --require-stable）</span>
      <span>风格：pixel-art 2.0.0 (Stable) · 强调：tomato</span>
    </footer>
  </main>
</template>
