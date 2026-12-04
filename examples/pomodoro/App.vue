<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { SfButton, SfPanel, SfInput, SfCheckbox, SfSelect, SfProgress, SfTabs, SfDialog, SfTimerDisplay } from '../../styles/pixel-art'
import SfDateInput from '../../styles/pixel-art/candidates/SfDateInput.vue'
import { dayKey } from './core/model.mjs'
import TomatoGarden from './TomatoGarden.vue'
import TomatoCount from './TomatoCount.vue'
import { usePomodoro } from './usePomodoro'
const {state,warning,error,summary,action,id} = usePomodoro()
const title = ref(''), settingsOpen = ref(false), confirmOpen = ref(false)
const announcement = ref<'focus' | 'rest' | null>(null)
const modes = [{value:'focus',label:'专注'},{value:'short',label:'短休息'},{value:'long',label:'长休息'}]
const modeName = computed(()=>modes.find(x=>x.value === state.value.mode)!.label)
const selected = computed(()=>state.value.session?.taskTitle || state.value.tasks.find(x=>x.id === state.value.activeTaskId)?.title || '自由专注')
const pending = ref<{type:string; mode?:string; id?:string; title:string; message:string} | null>(null)
const draft = ref({...state.value.settings})
const minuteOptions = (values: number[]) => values.map(value=>({value:String(value),label:`${value} 分钟`}))
const goalOptions = [1,2,3,4,6,8,12,16].map(value=>({value:String(value),label:`${value} 次专注`}))
const minutes = (seconds: number) => Number((seconds/60).toFixed(1)).toLocaleString('zh-CN')
const timeFormat = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
const recordFilterForm = ref<HTMLFormElement | null>(null)
const startDate = ref('')
const endDate = ref('')
const recordRange = ref({ start: '', end: '' })
const dateErrors = ref<{ start?: string; end?: string }>({})
const isRecordRangeActive = computed(() => Boolean(recordRange.value.start || recordRange.value.end))
const retainedRecords = computed(() => state.value.records)
const matchingRecords = computed(() => {
  const { start, end } = recordRange.value
  if (!start && !end) return retainedRecords.value
  const lower = start ? Number(start.replaceAll('-', '')) : -Infinity
  const upper = end ? Number(end.replaceAll('-', '')) : Infinity
  return retainedRecords.value.filter(record => {
    const day = Number(dayKey(record.completedAt).replaceAll('-', ''))
    return day >= lower && day <= upper
  })
})
const displayedRecords = computed(() => matchingRecords.value.slice(0, 20))

async function applyRecordRange() {
  const form = recordFilterForm.value
  const start = form?.querySelector<HTMLInputElement>('#record-start-date')
  const end = form?.querySelector<HTMLInputElement>('#record-end-date')
  const errors: typeof dateErrors.value = {}
  if (start?.validity.badInput || start?.validity.rangeOverflow) errors.start = '请输入完整有效的开始日期。'
  if (end?.validity.badInput || end?.validity.rangeOverflow) errors.end = '请输入完整有效的结束日期。'
  if (!errors.start && !errors.end && startDate.value && endDate.value && startDate.value > endDate.value) {
    errors.end = '结束日期不能早于开始日期。'
  }
  dateErrors.value = errors
  if (errors.start || errors.end) {
    await nextTick()
    const invalidField = errors.start ? start : end
    invalidField?.focus()
    return
  }
  recordRange.value = { start: startDate.value, end: endDate.value }
}

function clearRecordRange() {
  recordFilterForm.value?.reset()
  startDate.value = ''
  endDate.value = ''
  dateErrors.value = {}
  recordRange.value = { start: '', end: '' }
}

const maxWeek = computed(()=>Math.max(60,...summary.value.week.map(x=>x.seconds)))
watch(()=>state.value.timer.status,(status,previous)=>{
  if (status === 'finished' && previous === 'running') announcement.value = state.value.mode === 'focus' ? 'focus' : 'rest'
  else if (status === 'running') announcement.value = null
})
function addTask() { if (action('task-add',{id:id(),title:title.value})) title.value = '' }
function request(type: string, mode?: string) {
  if (type === 'mode' && mode === state.value.mode) return
  if (!state.value.session) { action(type,{mode}); return }
  pending.value = {type,mode,title:type === 'reset' ? '重置这次计时？' : '切换计时模式？',message:'已用时间将被放弃，本次不会计入专注记录或收获。任务会保留。'}
  confirmOpen.value = true
}
function removeTask(task: {id:string;title:string}) {
  pending.value = {type:'task-remove',id:task.id,title:'删除这项任务？',message:`“${task.title}”将从列表移除，已完成的专注记录会保留。`}
  confirmOpen.value = true
}
function confirm() {
  const operation = pending.value
  if (operation && action(operation.type,{mode:operation.mode,id:operation.id,discard:true})) confirmOpen.value = false
}
function openSettings() { draft.value = {...state.value.settings}; settingsOpen.value = true }
function saveSettings() { if (action('settings',{settings:{...draft.value}})) settingsOpen.value = false }
</script>

<template>
  <div class="sf-theme-meadow pomodoro" data-sf-accent="tomato">
    <div class="pom-shell">
      <header class="pom-header"><a href="#main" class="pom-brand"><span aria-hidden="true" class="pom-mark">▦</span><span>番茄小田<small>TOMATO GROVE</small></span></a><SfButton variant="secondary" @click="openSettings">计时设置</SfButton></header>
      <main id="main">
        <section class="pom-intro" aria-labelledby="welcome-title"><div><p class="pom-eyebrow">留一小块时间，给自己。</p><h1 id="welcome-title">专注一会儿，<br>种下一点好时光。</h1><p class="sf-help">先做好眼前的一件事。<br>完成专注后，你的小田就会结出番茄。</p></div><div class="pom-landscape"><TomatoGarden/><div><span>一块小田，一个目标。</span><span class="pom-pixel">GROW SLOWLY</span></div></div></section>
        <p v-if="warning" role="alert" class="pom-warning">{{ warning }}</p>
        <p v-if="error" role="alert" class="sf-error pom-notice">{{ error }}</p>
        <p role="status" aria-live="polite" class="pom-announcement"><template v-if="announcement === 'focus'">本次专注完成，收获 <TomatoCount :count="1" />。休息一下吧。</template><template v-else-if="announcement === 'rest'">休息结束，可以开始下一次专注了。</template></p>
        <div class="pom-grid">
          <SfPanel title="眼前的专注" class="pom-clock">
            <SfTabs :model-value="state.mode" label="计时模式" :items="modes" @update:model-value="request('mode',$event)">
              <template v-for="mode in modes" :key="mode.value" #[mode.value]><p class="sf-help">{{ mode.value === 'focus' ? '一次只做一件事，慢慢来。' : '起身走走，让眼睛和肩膀放松一下。' }}</p></template>
            </SfTabs>
            <SfTimerDisplay :remaining-seconds="state.timer.remaining" :running="state.timer.status === 'running'" :label="`${modeName}时间`" :start-label="state.timer.status === 'paused' ? '继续计时' : state.mode === 'focus' ? '开始专注' : '开始休息'" @start="action('start',{id:id()})" @pause="action('pause')" @reset="request('reset')">
              <template #caption>{{ state.timer.status === 'finished' ? '这一段已经完成，准备好再开始下一段。' : state.timer.status === 'paused' ? '已暂停。准备好后继续。' : state.mode === 'focus' ? '番茄慢慢长大，你只管眼前这件事。' : '休息也值得认真对待。' }}</template>
            </SfTimerDisplay>
            <div class="pom-current"><span class="sf-help">{{ state.session ? '本次任务' : '选定任务' }}</span><strong>{{ state.mode === 'focus' ? selected : '好好休息' }}</strong><span v-if="state.session && state.mode === 'focus'" class="sf-help">本次任务已锁定，专注完成后可切换。</span></div>
            <SfProgress label="今日专注目标" :value="summary.todayCount" :max="state.settings.dailyGoal" :show-value="false"/><p class="sf-help pom-goal">{{ summary.todayCount }} / {{ state.settings.dailyGoal }} 次{{ summary.todayCount >= state.settings.dailyGoal ? ' · 今天的小目标完成了' : ' · 每次前进一点' }}</p>
            <template #footer><div class="pom-inline-stats"><span>今日专注 <strong>{{ minutes(summary.todaySeconds) }}</strong> 分钟</span><span>今日收获 <TomatoCount :count="summary.todayCount" /></span></div></template>
          </SfPanel>
          <SfPanel title="这次，只做一件事" class="pom-task-panel">
            <template #actions><span class="sf-help">今日完成 {{ summary.todayTasks }} 项</span></template>
            <form class="pom-task-form" @submit.prevent="addTask"><SfInput v-model="title" label="写下一个小目标" placeholder="例如：读完一节课程" required/><SfButton type="submit" :disabled="state.tasks.length >= 100">添加任务</SfButton></form>
            <p v-if="!state.tasks.length" class="pom-empty">小田还是空的。写下一件想做的事，<br>也可以直接开始自由专注。</p>
            <ul v-else class="pom-task-list" aria-label="任务列表"><li v-for="task in state.tasks" :key="task.id" :data-done="task.done" :data-current="state.activeTaskId === task.id"><SfCheckbox :model-value="task.done" :label="task.title" @update:model-value="action('task-toggle',{id:task.id})"/><div class="pom-task-actions"><SfButton variant="quiet" :disabled="Boolean(state.session) || task.done" :aria-pressed="state.activeTaskId === task.id" :aria-label="`选定任务：${task.title}`" @click="action('task-select',{id:task.id})">{{ state.activeTaskId === task.id ? '已选定' : '选定' }}</SfButton><SfButton variant="quiet" :disabled="state.session?.taskId === task.id" :aria-label="`删除任务：${task.title}`" @click="removeTask(task)">删除</SfButton></div></li></ul>
            <template #footer><SfButton variant="quiet" :disabled="Boolean(state.session) || !state.activeTaskId" @click="action('task-select',{id:null})">切回自由专注</SfButton><p class="sf-help">任务勾选表示完成事项；番茄由完成专注获得。</p></template>
          </SfPanel>
          <SfPanel title="专注留下的足迹" class="pom-stats-panel">
            <dl class="pom-stat-grid"><div><dt>今日专注</dt><dd>{{ minutes(summary.todaySeconds) }}<span>分钟</span></dd></div><div><dt>累计专注</dt><dd>{{ minutes(summary.totalSeconds) }}<span>分钟</span></dd></div></dl>
            <h3>最近七天</h3><ul class="pom-week" aria-label="最近七天专注分钟数"><li v-for="day in summary.week" :key="day.day"><span>{{ day.day.slice(5).replace('-','/') }}</span><span class="pom-bar" aria-hidden="true"><i :style="{width:`${day.seconds/maxWeek*100}%`}"/></span><span>{{ minutes(day.seconds) }} 分</span></li></ul><p class="sf-help">按北京时间归属完成日期，统计基于保留记录。</p>
          </SfPanel>
          <SfPanel title="你的番茄小田" class="pom-harvest"><TomatoGarden/><div class="pom-harvest-body"><span class="sf-help">累计收获</span><p class="pom-harvest-count"><TomatoCount :count="summary.totalCompleted" /></p><p class="sf-help">{{ summary.totalCompleted ? '一颗颗收获，都是你认真留下的时间。' : '第一颗番茄，从眼前这次专注开始。' }}<br>完成专注才计入收获。</p></div></SfPanel>
          <SfPanel title="专注记录" class="pom-records">
            <template #actions>
              <span v-if="!isRecordRangeActive" class="sf-help">最近 {{ displayedRecords.length }} 条</span>
            </template>
            <form id="focus-records" ref="recordFilterForm" class="pom-record-filter" novalidate @submit.prevent="applyRecordRange">
              <SfDateInput id="record-start-date" v-model="startDate" label="开始日期" max="9999-12-31" :error="dateErrors.start" />
              <SfDateInput id="record-end-date" v-model="endDate" label="结束日期" max="9999-12-31" :error="dateErrors.end" />
              <div class="pom-record-filter-actions">
                <SfButton type="submit">筛选记录</SfButton>
                <SfButton variant="quiet" @click="clearRecordRange">清空日期</SfButton>
              </div>
              <p class="sf-help pom-record-filter-help">按北京时间筛选，包含首尾日期。留空表示该端不限。</p>
            </form>
            <p v-if="isRecordRangeActive" class="sf-help" aria-live="polite">
              {{ recordRange.start || '不限开始' }} 至 {{ recordRange.end || '不限结束' }} · 共 {{ matchingRecords.length }} 条<span v-if="matchingRecords.length > displayedRecords.length">，显示最近 {{ displayedRecords.length }} 条</span>
            </p>
            <p v-if="!state.records.length" class="pom-empty">还没有完成记录。完成一次专注后，会在这里留下足迹。</p>
            <p v-else-if="!displayedRecords.length" class="pom-empty">这段日期内没有专注记录。</p>
            <ol v-else class="pom-record-list" aria-label="专注记录"><li v-for="record in displayedRecords" :key="record.id"><div><strong>{{ record.taskTitle }}</strong><time :datetime="new Date(record.completedAt).toISOString()">{{ timeFormat.format(record.completedAt) }}</time></div><span class="pom-record-reward">{{ minutes(record.durationSeconds) }} 分钟 <TomatoCount :count="1" /></span></li></ol>
            <template #footer><p class="sf-help">记录与任务保存在当前浏览器。保留最近 2000 次完成记录，累计收获持续保留。请在同一标签页使用。</p></template>
          </SfPanel>
        </div>
      </main>
      <footer class="pom-footer">慢一点，也在向前。<span>番茄小田 · MEADOW PIXEL</span></footer>
    </div>
    <SfDialog v-model:open="settingsOpen" title="计时设置" description="让节奏适合今天的自己。修改时长会重置未开始的计时。"><form id="pom-settings" class="pom-settings" @submit.prevent="saveSettings"><SfSelect :model-value="String(draft.focusMinutes)" label="专注时长" :options="minuteOptions([...new Set([1,15,25,45,50,draft.focusMinutes])].sort((a,b)=>a-b))" :disabled="Boolean(state.session)" @update:model-value="draft.focusMinutes = Number($event)"/><SfSelect :model-value="String(draft.shortMinutes)" label="短休息" :options="minuteOptions([...new Set([1,5,10,draft.shortMinutes])].sort((a,b)=>a-b))" :disabled="Boolean(state.session)" @update:model-value="draft.shortMinutes = Number($event)"/><SfSelect :model-value="String(draft.longMinutes)" label="长休息" :options="minuteOptions([...new Set([10,15,20,30,draft.longMinutes])].sort((a,b)=>a-b))" :disabled="Boolean(state.session)" @update:model-value="draft.longMinutes = Number($event)"/><SfSelect :model-value="String(draft.dailyGoal)" label="每日目标" :options="goalOptions.some(x=>Number(x.value) === draft.dailyGoal) ? goalOptions : [...goalOptions,{value:String(draft.dailyGoal),label:`${draft.dailyGoal} 次专注`}]" @update:model-value="draft.dailyGoal = Number($event)"/><p v-if="state.session" class="sf-help">正在进行的计时结束或重置后，可以修改时长。</p><p v-if="error" class="sf-error" role="alert">{{ error }}</p></form><template #footer><SfButton variant="quiet" @click="settingsOpen = false">取消</SfButton><SfButton type="submit" form="pom-settings">保存设置</SfButton></template></SfDialog>
    <SfDialog v-model:open="confirmOpen" :title="pending?.title || '请确认'" :description="pending?.message"><template #footer><SfButton variant="secondary" @click="confirmOpen = false">保留当前</SfButton><SfButton variant="danger" @click="confirm">确认{{ pending?.type === 'task-remove' ? '删除' : '放弃' }}</SfButton></template></SfDialog>
  </div>
</template>
