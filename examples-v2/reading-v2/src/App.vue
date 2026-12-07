<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  NightHandheldFrame,
  NightMilestone,
  SfButton,
  SfCheckbox,
  SfDateInput,
  SfDialog,
  SfInput,
  SfPanel,
  SfProgress,
  SfSelect,
  SfTabs
} from './vendor/style-factory/index.ts'
import {
  computeBatchCheckState,
  computeCompletionPercent,
  computeReadingMilestone,
  createReadingTask,
  DEFAULT_READING_DATE,
  FILTER_PRIORITY_OPTIONS,
  FILTER_STATUS_OPTIONS,
  filterReadingTasks,
  getPriorityBadge,
  loadReadingTasks,
  normalizePriority,
  normalizePriorityFilter,
  normalizeStatusFilter,
  PRIORITY_OPTIONS,
  saveReadingTasks,
  validateNewReadingTask,
  type ReadingTask
} from './logic.ts'

const storage = typeof window !== 'undefined' ? window.localStorage : null
const tasks = ref<ReadingTask[]>(loadReadingTasks(storage))
const activeTab = ref<string>('list')
const statusBanner = ref<string>('掌机已开机：可勾选书单打卡，或点击「新增夜读任务」添加章节。')

const filter = reactive({
  status: 'all',
  priority: 'all',
  targetDate: ''
})

const addDialogOpen = ref<boolean>(false)
const draft = reactive({
  title: '',
  targetDate: DEFAULT_READING_DATE,
  priority: 'high'
})
const titleError = ref<string>('')
const dateError = ref<string>('')

const tabItems = [
  { value: 'list', label: '今日书单' },
  { value: 'filter', label: '筛选查询' },
  { value: 'guide', label: '打卡说明' }
]

const doneCount = computed(() => tasks.value.filter(t => t.done).length)
const totalCount = computed(() => tasks.value.length)
const completionPercent = computed(() => computeCompletionPercent(tasks.value))
const milestone = computed(() => computeReadingMilestone(tasks.value))
const batchState = computed(() => computeBatchCheckState(tasks.value))

const filteredTasks = computed(() =>
  filterReadingTasks(tasks.value, {
    status: normalizeStatusFilter(filter.status),
    priority: normalizePriorityFilter(filter.priority),
    targetDate: filter.targetDate
  })
)

watch(
  tasks,
  next => {
    saveReadingTasks(next, storage)
  },
  { deep: true }
)

function handleBatchCheckedUpdate(nextChecked: boolean) {
  tasks.value = tasks.value.map(task => ({ ...task, done: nextChecked }))
  statusBanner.value = nextChecked
    ? `已批量打卡全部 ${tasks.value.length} 项夜读任务。`
    : '已取消全部打卡状态，可重新逐条勾选。'
}

function handleTaskCheckedChange(taskId: string, checked: boolean) {
  tasks.value = tasks.value.map(task =>
    task.id === taskId ? { ...task, done: checked } : task
  )
  const target = tasks.value.find(task => task.id === taskId)
  if (target) {
    statusBanner.value = checked
      ? `已完成打卡：「${target.title}」`
      : `已移回待读：「${target.title}」`
  }
}

function openAddDialog() {
  draft.title = ''
  draft.targetDate = DEFAULT_READING_DATE
  draft.priority = 'high'
  titleError.value = ''
  dateError.value = ''
  addDialogOpen.value = true
}

function handleSubmitNewTask() {
  const check = validateNewReadingTask({
    title: draft.title,
    targetDate: draft.targetDate
  })
  titleError.value = check.titleError ?? ''
  dateError.value = check.dateError ?? ''
  if (!check.ok) return

  const newTask = createReadingTask({
    title: draft.title,
    targetDate: draft.targetDate,
    priority: normalizePriority(draft.priority)
  })
  tasks.value = [newTask, ...tasks.value]
  addDialogOpen.value = false
  activeTab.value = 'list'
  statusBanner.value = `已新增夜读任务：「${newTask.title}」（目标日期 ${newTask.targetDate}）。`
}

function resetFilters() {
  filter.status = 'all'
  filter.priority = 'all'
  filter.targetDate = ''
}
</script>

<template>
  <main class="read-page" data-app="reading-v2">
    <header class="read-page-head">
      <h1 class="read-page-title">夜读清单与里程碑打卡</h1>
      <p class="read-page-sub">
        Frontend Style Factory V2 实证业务 B · <code>night-handheld</code> + 双硬件扩展件
      </p>
    </header>

    <NightHandheldFrame
      label="夜读学习清单掌机主界面"
      brand="NIGHT READER V2"
      status-text="● ON"
      footer-label="CHECK / MILESTONE"
      data-read-frame
    >
      <div class="read-screen-stack">
        <div class="read-night-banner">
          <div class="read-night-banner__copy">
            <span class="read-night-banner__eyebrow">CARTRIDGE 02 · READING LOG</span>
            <span class="read-night-banner__title">今晚夜读进度 · {{ doneCount }} / {{ totalCount }}</span>
          </div>
          <svg
            class="read-night-sky-svg"
            viewBox="0 0 24 18"
            aria-hidden="true"
            shape-rendering="crispEdges"
          >
            <rect x="0" y="0" width="24" height="18" style="fill: var(--sf-art-night-bg)" />
            <rect x="3" y="3" width="2" height="2" style="fill: var(--sf-art-night-star)" />
            <rect x="10" y="2" width="1" height="1" style="fill: var(--sf-art-night-star)" />
            <rect x="17" y="2" width="4" height="4" style="fill: var(--sf-art-night-moon)" />
            <rect x="0" y="12" width="24" height="6" style="fill: var(--sf-art-night-hills)" />
            <rect x="4" y="9" width="6" height="9" style="fill: var(--sf-art-night-building)" />
            <rect x="3" y="8" width="8" height="2" style="fill: var(--sf-art-night-roof)" />
            <rect x="6" y="11" width="2" height="2" style="fill: var(--sf-art-night-window)" />
          </svg>
        </div>

        <NightMilestone
          :icon="milestone.icon"
          :title="milestone.title"
          :description="milestone.description"
          data-read-milestone
        />

        <SfProgress
          :label="`全书单完成度（${doneCount} / ${totalCount} 项）`"
          :value="completionPercent"
          :max="100"
          data-read-progress
        />

        <SfTabs
          v-model="activeTab"
          label="夜读掌机视图切换"
          :items="tabItems"
          data-read-tabs
        >
          <template #list>
            <SfPanel title="夜读待办书单" data-read-list-panel>
              <template #actions>
                <SfButton
                  variant="primary"
                  size="small"
                  data-read-open-add
                  @click="openAddDialog"
                >
                  新增夜读任务
                </SfButton>
              </template>

              <div class="read-screen-stack">
                <div class="read-toolbar">
                  <SfCheckbox
                    :model-value="batchState.checked"
                    :indeterminate="batchState.indeterminate"
                    :label="`批量全选（已完成 ${doneCount}/${totalCount}）`"
                    data-read-batch-checkbox
                    @update:model-value="handleBatchCheckedUpdate"
                  />
                </div>

                <ul v-if="tasks.length > 0" class="read-list" data-read-task-list>
                  <li
                    v-for="task in tasks"
                    :key="task.id"
                    class="read-item"
                    :class="{ 'read-item--done': task.done }"
                    :data-read-item="task.id"
                  >
                    <SfCheckbox
                      :model-value="task.done"
                      :label="task.title"
                      :data-read-item-checkbox="task.id"
                      @update:model-value="val => handleTaskCheckedChange(task.id, val)"
                    />
                    <div class="read-item__meta">
                      <span>目标日期：{{ task.targetDate }}</span>
                      <span
                        class="read-tag"
                        :class="{ 'read-tag--high': task.priority === 'high' }"
                      >
                        {{ getPriorityBadge(task.priority) }}
                      </span>
                    </div>
                  </li>
                </ul>
                <p v-else class="read-empty">
                  当前书单为空，点击右上角「新增夜读任务」添加第一条计划。
                </p>
              </div>
            </SfPanel>
          </template>

          <template #filter>
            <SfPanel title="按状态与优先级筛选" data-read-filter-panel>
              <template #actions>
                <SfButton variant="quiet" size="small" data-read-reset-filter @click="resetFilters">
                  清空条件
                </SfButton>
              </template>

              <div class="read-filter-stack">
                <SfSelect
                  v-model="filter.status"
                  label="完成状态"
                  :options="FILTER_STATUS_OPTIONS"
                  data-read-filter-status
                />
                <SfSelect
                  v-model="filter.priority"
                  label="优先级"
                  :options="FILTER_PRIORITY_OPTIONS"
                  data-read-filter-priority
                />
                <SfDateInput
                  v-model="filter.targetDate"
                  label="不晚于目标日期"
                  min="2026-01-01"
                  max="2027-12-31"
                  data-read-filter-date
                />

                <div class="read-filter-summary">
                  <span data-read-filter-count>命中 {{ filteredTasks.length }} / {{ totalCount }} 项</span>
                </div>

                <ul v-if="filteredTasks.length > 0" class="read-list" data-read-filtered-list>
                  <li
                    v-for="task in filteredTasks"
                    :key="task.id"
                    class="read-item"
                    :class="{ 'read-item--done': task.done }"
                  >
                    <SfCheckbox
                      :model-value="task.done"
                      :label="task.title"
                      @update:model-value="val => handleTaskCheckedChange(task.id, val)"
                    />
                    <div class="read-item__meta">
                      <span>目标日期：{{ task.targetDate }}</span>
                      <span class="read-tag">{{ getPriorityBadge(task.priority) }}</span>
                    </div>
                  </li>
                </ul>
                <p v-else class="read-empty" data-read-filter-empty>
                  当前筛选条件下无匹配书目，可放宽状态或日期条件。
                </p>
              </div>
            </SfPanel>
          </template>

          <template #guide>
            <SfPanel title="V2 掌机消费契约说明">
              <ol class="read-guide-list">
                <li>本应用通过 <code>factory/sync-consumer.mjs init --style night-handheld</code> 同步 9 件通用模具与 2 件掌机专属扩展件（<code>NightHandheldFrame</code> + <code>NightMilestone</code>），未手工改动只读同步区。</li>
                <li>书单增删、批量半选态推导、里程碑徽章规则与 <code>localStorage</code> 持久化全部由应用层 <code>src/logic.ts</code> 承担。</li>
                <li>顶部进度条延续夜读掌机标志性 2px 夹心橘色轨道（<code>#806fa0</code> / <code>#e8dbbe</code> / <code>#b34a12</code>）。</li>
              </ol>
            </SfPanel>
          </template>
        </SfTabs>

        <p class="read-status-bar" role="status" aria-live="polite" data-read-status>
          {{ statusBanner }}
        </p>
      </div>
    </NightHandheldFrame>

    <SfDialog
      v-model:open="addDialogOpen"
      title="新增夜读任务"
      description="填写今晚或本周的阅读书名、章节与目标完成日期；保存后将实时更新进度条与掌机里程碑。"
      :close-on-backdrop="true"
    >
      <div class="read-dialog-form" data-read-dialog-form>
        <SfInput
          v-model="draft.title"
          label="书名 / 章节标题"
          placeholder="例如：《重构》第 4 章 构筑测试体系"
          :error="titleError || undefined"
          required
          data-read-input-title
        />
        <SfDateInput
          v-model="draft.targetDate"
          label="目标完成日期"
          min="2026-01-01"
          max="2027-12-31"
          :error="dateError || undefined"
          data-read-input-date
        />
        <SfSelect
          v-model="draft.priority"
          label="阅读优先级"
          :options="PRIORITY_OPTIONS"
          data-read-select-priority
        />
      </div>

      <template #footer>
        <SfButton variant="secondary" data-read-dialog-cancel @click="addDialogOpen = false">
          取消
        </SfButton>
        <SfButton variant="primary" data-read-dialog-submit @click="handleSubmitNewTask">
          保存任务
        </SfButton>
      </template>
    </SfDialog>

    <footer class="read-page-foot">
      <span>只读同步区：src/vendor/style-factory（style-lock.json 零篡改 · --require-stable）</span>
      <span>风格：night-handheld 2.0.0 (Stable)</span>
    </footer>
  </main>
</template>
