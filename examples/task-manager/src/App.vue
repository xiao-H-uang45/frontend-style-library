<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { SfButton, SfPanel, SfInput, SfCheckbox, SfSelect, SfProgress, SfDialog } from '../style-library/styles/pixel-art/index.ts'
import SfDateInput from '../style-library/styles/pixel-art/candidates/SfDateInput.vue'
import { cleanDraft, courseStats, dueState, filterTasks, localDate, priorities, priorityNames, readTasks, saveTasks, taskStats, validateTask } from './tasks.js'
import type { Task, TaskErrors } from './types'

let storage: Pick<Storage, 'getItem' | 'setItem'>
try { storage = window.localStorage } catch { storage = { getItem() { throw new Error('unavailable') }, setItem() { throw new Error('unavailable') } } }
const initial = readTasks(storage)
const tasks = ref(initial.tasks)
const warning = ref(initial.warning)
const notice = ref('')
const today = ref(localDate())
const dateLabel = computed(() => new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(`${today.value}T12:00:00`)))
const filters = reactive({ keyword: '', course: '', status: 'all', due: 'all' })
const activeFilters = computed(() => !!(filters.keyword || filters.course || filters.status !== 'all' || filters.due !== 'all'))
const visible = computed(() => filterTasks(tasks.value, filters, today.value))
const stats = computed(() => taskStats(tasks.value, today.value))
const courses = computed(() => courseStats(tasks.value))
const courseOptions = computed(() => [{ value: '', label: '全部课程' }, ...courses.value.map(x => ({ value: x.course, label: x.course }))])
const statusOptions = [{ value: 'all', label: '全部状态' }, { value: 'pending', label: '待完成' }, { value: 'completed', label: '已完成' }]
const dueOptions = [{ value: 'all', label: '全部日期' }, { value: 'overdue', label: '已逾期（未完成）' }, { value: 'today', label: '今天到期' }, { value: 'next7', label: '未来 7 天（不含今天）' }, { value: 'none', label: '未设日期' }]
const dialogOpen = ref(false)
let focusAfterDelete = false
const mode = ref('create')
const currentId = ref('')
const currentTask = computed(() => tasks.value.find(t => t.id === currentId.value))
const draft = reactive({ title: '', course: '', priority: 'normal', dueDate: '' })
const errors = ref<TaskErrors>({})
const taskForm = ref<HTMLFormElement | null>(null)
const dialogTitle = computed(() => mode.value === 'delete' ? '删除这项任务？' : mode.value === 'edit' ? '编辑学习任务' : '新建学习任务')
const dialogDescription = computed(() => mode.value === 'delete' ? '删除后将同时更新学习统计，此操作无法撤销。' : '把目标拆成一件可以完成的小事。带 * 的为必填项。')
function resetFilters() { Object.assign(filters, { keyword: '', course: '', status: 'all', due: 'all' }) }
function persist(message: string) {
  if (initial.persistenceBlocked) {
    notice.value = `${message}，仅保留在本页内存；原始存档未被覆盖。`
  } else {
    warning.value = saveTasks(storage, tasks.value)
    notice.value = warning.value ? `${message}，但尚未保存到浏览器。` : `${message}，已保存到当前浏览器。`
  }
  if (filters.course && !courses.value.some(c => c.course === filters.course)) filters.course = ''
}
function openEditor(task?: Task) {
  mode.value = task ? 'edit' : 'create'
  currentId.value = task?.id || ''
  Object.assign(draft, task ? cleanDraft(task) : { title: '', course: '', priority: 'normal', dueDate: '' })
  errors.value = {}
  dialogOpen.value = true
}
function openDelete(task: Task) { mode.value = 'delete'; currentId.value = task.id; dialogOpen.value = true }
function clearDueDate() {
  const dateField = taskForm.value?.querySelector<HTMLInputElement>('#task-due-date')
  // Reset the native editor even if a partial date has already emitted an empty value.
  if (dateField) dateField.value = ''
  draft.dueDate = ''
  delete errors.value.dueDate
  dateField?.focus()
}
async function submitTask() {
  errors.value = validateTask(draft)
  if (taskForm.value?.querySelector<HTMLInputElement>('#task-due-date')?.validity.badInput) {
    errors.value.dueDate = '请填写完整有效的日期，或清空日期。'
  }
  if (Object.keys(errors.value).length) {
    await nextTick()
    taskForm.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  const data = cleanDraft(draft)
  if (mode.value === 'edit') {
    const task = currentTask.value
    if (!task) return
    Object.assign(task, data)
    persist('任务已更新')
  } else {
    tasks.value.push({ ...data, id: globalThis.crypto?.randomUUID?.() || `task-${Date.now()}-${Math.random().toString(16).slice(2)}`, completed: false, createdAt: Date.now() })
    persist('任务已添加')
  }
  dialogOpen.value = false
}
function toggleTask(task: Task, completed: boolean) { task.completed = completed; persist(completed ? '任务已完成' : '任务已恢复为待完成') }
function deleteTask() {
  tasks.value = tasks.value.filter(t => t.id !== currentId.value)
  persist('任务已删除')
  focusAfterDelete = true
  dialogOpen.value = false
}
function afterDialogClose() {
  if (focusAfterDelete) { document.querySelector<HTMLElement>('.page-intro button')?.focus(); focusAfterDelete = false }
}
function dueLabel(task: Task) {
  if (!task.dueDate) return '未设日期'
  const state = dueState(task, today.value)
  return `${task.dueDate}${!task.completed && state === 'overdue' ? ' · 已逾期' : state === 'today' ? ' · 今天到期' : ' 到期'}`
}
let dateTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  dateTimer = setInterval(() => { today.value = localDate() }, 60_000)
  document.addEventListener('visibilitychange', updateDate)
})
function updateDate() { today.value = localDate() }
onBeforeUnmount(() => { clearInterval(dateTimer); document.removeEventListener('visibilitychange', updateDate) })
</script>

<template>
  <div class="sf-theme-meadow study-app">
    <a class="skip-link" href="#task-list">跳到任务列表</a>
    <div class="app-shell">
      <header class="app-header">
        <div class="brand">
          <svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true" shape-rendering="crispEdges"><path d="M4 6h14v3h4V6h14v28H23v3h-6v-3H4z" fill="var(--sf-art-leaf)"/><path d="M7 9h10v3h3v19h-3v-1H7zm16 0h10v21H23z" fill="var(--sf-color-surface)"/><path d="M10 15h5v2h-5zm0 6h5v2h-5zm16-6h4v2h-4zm0 6h4v2h-4z" fill="var(--sf-art-ground)"/></svg>
          <div><p class="brand-name">学习小径</p><p class="brand-caption">学习任务管理器</p></div>
        </div>
        <p class="header-date">{{ dateLabel }}</p>
      </header>

      <main>
        <section class="page-intro" aria-labelledby="page-title">
          <div><p class="eyebrow">一步一步，学有所成</p><h1 id="page-title">把今天的学习，安排好。</h1><p class="intro-copy">整理课程与待办，给每一次进步留个记录。</p></div>
          <SfButton size="large" @click="openEditor()"><span aria-hidden="true">＋</span> 新建学习任务</SfButton>
        </section>

        <p v-if="warning" class="storage-warning" role="alert">{{ warning }}</p>
        <p class="operation-notice" role="status" aria-live="polite">{{ notice }}</p>

        <div class="overview-grid">
          <SfPanel class="overall-panel" title="学习进度">
            <div class="progress-intro"><span class="progress-number">{{ stats.percentage }}<small>%</small></span><p>已完成 <strong>{{ stats.completed }}</strong> / {{ stats.total }} 项任务<br><span class="muted">{{ stats.total ? '每完成一项，离目标就近一步。' : '从第一项任务开始，慢慢积累。' }}</span></p></div>
            <SfProgress label="全部任务完成进度" :value="stats.percentage" :show-value="false" />
          </SfPanel>
          <SfPanel title="待完成" class="stat-panel"><span class="stat-number">{{ stats.pending }}</span><p class="muted">值得专注的小目标</p></SfPanel>
          <SfPanel title="今天到期" class="stat-panel"><span class="stat-number">{{ stats.today }}</span><p class="muted">今天需要完成的任务</p></SfPanel>
          <SfPanel title="已逾期" class="stat-panel"><span class="stat-number" :class="{ 'warning-text': stats.overdue }">{{ stats.overdue }}</span><p class="muted">未完成且超过到期日</p></SfPanel>
        </div>

        <div class="workspace-grid">
          <SfPanel title="我的学习任务" class="task-panel">
            <template #actions><span class="count-note">{{ tasks.length }} 项</span></template>
            <div class="filters">
              <SfInput v-model="filters.keyword" label="搜索任务" type="search" placeholder="搜索任务名称或课程…" class="search-field" />
              <SfSelect v-model="filters.course" label="课程" :options="courseOptions" />
              <SfSelect v-model="filters.status" label="状态" :options="statusOptions" />
              <SfSelect v-model="filters.due" label="到期时间" :options="dueOptions" />
            </div>
            <div class="list-toolbar"><p class="muted" role="status">显示 {{ visible.length }} / {{ tasks.length }} 项 · 未完成优先，按到期日排列</p><SfButton variant="quiet" size="small" :disabled="!activeFilters" @click="resetFilters">清除筛选</SfButton></div>

            <div id="task-list" tabindex="-1" class="task-list">
              <div v-if="!tasks.length" class="empty-state">
                <span class="empty-symbol" aria-hidden="true">＋</span><h3>留一点时间，给想学的事。</h3><p>这里还没有任务。添加课程和学习目标，<br>从一件小事开始吧。</p><SfButton variant="secondary" @click="openEditor()">添加第一项任务</SfButton>
              </div>
              <div v-else-if="!visible.length" class="empty-state"><h3>没有符合条件的任务</h3><p>试试其他关键词，或清除筛选查看全部任务。</p><SfButton variant="secondary" @click="resetFilters">查看全部任务</SfButton></div>
              <ul v-else class="task-items">
                <li v-for="task in visible" :key="task.id" class="task-item" :class="{ 'is-completed': task.completed }" :data-task-id="task.id">
                  <article :aria-labelledby="`task-${task.id}`">
                    <div class="task-heading"><h3 :id="`task-${task.id}`" class="task-title">{{ task.title }}</h3><span class="priority-label" :data-priority="task.priority">{{ priorityNames[task.priority] }}</span></div>
                    <div class="task-metadata"><span class="course-label">{{ task.course }}</span><time v-if="task.dueDate" :datetime="task.dueDate" :class="{ 'warning-text': !task.completed && dueState(task, today) === 'overdue' }">{{ dueLabel(task) }}</time><span v-else>{{ dueLabel(task) }}</span></div>
                    <div class="task-bottom"><SfCheckbox :model-value="task.completed" :label="task.completed ? '已完成' : '标记完成'" @update:model-value="toggleTask(task, $event)" /><div class="task-actions"><SfButton variant="quiet" size="small" :aria-label="`编辑任务：${task.title}`" @click="openEditor(task)">编辑</SfButton><SfButton variant="quiet" size="small" :aria-label="`删除任务：${task.title}`" @click="openDelete(task)">删除</SfButton></div></div>
                  </article>
                </li>
              </ul>
            </div>
          </SfPanel>

          <aside class="sidebar" aria-label="学习概览">
            <SfPanel title="按课程看进度">
              <p v-if="!courses.length" class="muted course-empty">添加任务后，这里会按课程整理你的学习进度。</p>
              <ul v-else class="course-list"><li v-for="row in courses" :key="row.course"><div class="course-summary"><h3>{{ row.course }}</h3><span>{{ row.completed }}/{{ row.total }}</span></div><SfProgress :label="`${row.course}完成进度`" :value="row.completed" :max="row.total" :show-value="false" /></li></ul>
            </SfPanel>
            <section class="study-note" aria-labelledby="study-note-title">
              <h3 id="study-note-title" class="eyebrow">给学习留一点余地</h3>
              <p>把“学完一门课”拆成<br>“读一节、练一题、记一页”。</p>
              <p class="study-note__closing">小而清晰的目标，更容易开始。</p>
            </section>
            <p class="storage-note">任务保存在当前浏览器中。<br>清理浏览器数据会移除记录。</p>
          </aside>
        </div>
      </main>
      <footer class="app-footer"><span>学习小径</span><span>按自己的节奏，向前一步。</span></footer>
    </div>

    <SfDialog v-model:open="dialogOpen" :title="dialogTitle" :description="dialogDescription" @close="afterDialogClose">
      <template v-if="mode === 'delete'"><p class="delete-title">{{ currentTask?.title }}</p><p class="muted">{{ currentTask?.course }}</p></template>
      <form v-else id="task-form" ref="taskForm" class="task-form" novalidate @submit.prevent="submitTask">
        <SfInput id="task-title" v-model="draft.title" label="学习任务" placeholder="例如：完成第 3 章课后练习" help="写下一件具体的小目标，最多 180 个字符。" :error="errors.title" required />
        <SfInput id="task-course" v-model="draft.course" label="课程" placeholder="例如：高等数学" help="同名课程会自动归为一组，最多 40 个字符。" :error="errors.course" required />
        <div class="form-columns">
          <SfSelect v-model="draft.priority" label="优先级" :options="priorities" :error="errors.priority" />
          <div class="date-field">
            <SfDateInput id="task-due-date" v-model="draft.dueDate" label="到期日期（可选）" help="留空表示暂不设日期。" :error="errors.dueDate" />
            <SfButton variant="quiet" size="small" @click="clearDueDate">清空日期</SfButton>
          </div>
        </div>
      </form>
      <template #footer><SfButton variant="secondary" @click="dialogOpen = false">取消</SfButton><SfButton v-if="mode === 'delete'" variant="danger" @click="deleteTask">确认删除</SfButton><SfButton v-else type="submit" form="task-form">{{ mode === 'edit' ? '保存修改' : '添加任务' }}</SfButton></template>
    </SfDialog>
  </div>
</template>
