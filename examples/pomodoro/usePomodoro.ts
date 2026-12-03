import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { createState, dayKey, readSnapshot, STORAGE_KEY, summarise, transition } from './core/model.mjs'

export function usePomodoro() {
  const now = ref(Date.now()), warning = ref(''), error = ref('')
  let writable = true, storage: Storage | null = null, initial = createState()
  try { storage = window.localStorage; initial = readSnapshot(storage.getItem(STORAGE_KEY)) }
  catch { writable = false; warning.value = '原存档无法读取，已保留原数据。本次操作仅在内存中生效，请先备份原存档。' }
  const state = shallowRef(initial)
  const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  function save() {
    if (!writable || !storage) return
    try { storage.setItem(STORAGE_KEY,JSON.stringify(state.value)) }
    catch { writable = false; warning.value = '浏览器无法保存数据，本次后续操作仅在内存中生效。请保持页面打开并备份重要记录。' }
  }
  function action(type: string, data: Record<string,unknown> = {}) {
    const previous = state.value
    now.value = Date.now()
    try {
      state.value = transition(previous,{...data,type,now:now.value})
      if (type !== 'tick' || state.value.timer.status !== previous.timer.status || state.value.records !== previous.records) save()
      if (type !== 'tick') error.value = ''
      return true
    } catch (e) { error.value = e instanceof Error ? e.message : '操作失败。'; return false }
  }
  action('tick')
  let interval: ReturnType<typeof setInterval>
  const refresh = () => action('tick')
  onMounted(()=>{ interval = setInterval(refresh,250); document.addEventListener('visibilitychange',refresh) })
  onUnmounted(()=>{ clearInterval(interval); document.removeEventListener('visibilitychange',refresh) })
  const today = computed(()=>dayKey(now.value))
  const tasks = computed(()=>state.value.tasks), records = computed(()=>state.value.records), totals = computed(()=>state.value.totals)
  // Do not recalculate the entire history on every countdown tick.
  const stats = computed(()=>summarise({tasks:tasks.value,records:records.value,totals:totals.value},new Date(`${today.value}T12:00:00+08:00`).getTime()))
  return {state,now,warning,error,summary:stats,action,id}
}
