import { createTimer, startTimer, tickTimer, pauseTimer } from './timer.mjs'

export const STORAGE_KEY = 'style-factory-pomodoro:v1'
export const MAX_RECORDS = 2000
export const MAX_TASKS = 100
/** @type {Readonly<import('./types').Settings>} */
export const DEFAULT_SETTINGS = Object.freeze({ focusMinutes:25, shortMinutes:5, longMinutes:15, dailyGoal:4 })
const modes = { focus:'focusMinutes', short:'shortMinutes', long:'longMinutes' }
const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit' })
export function dayKey(now) {
  const parts = Object.fromEntries(dateFormat.formatToParts(now).map(x => [x.type,x.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}
const integer = (x,min,max) => Number.isSafeInteger(x) && x >= min && x <= max
const timestamp = x => Number.isFinite(x) && x >= 0 && x <= 8.64e15
const validId = x => typeof x === 'string' && x.length > 0 && x.length <= 120
const validTitle = x => typeof x === 'string' && x.trim().length > 0 && x.length <= 120
function fail(message) { throw new Error(message) }
function settingsOf(value) {
  if (!value || !['focusMinutes','shortMinutes','longMinutes'].every(key => integer(value[key],1,180)) || !integer(value.dailyGoal,1,16)) fail('时长须为 1–180 分钟，目标须为 1–16 次。')
  return Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map(key => [key,value[key]]))
}
/** @returns {import('./types').PomodoroState} */
export function createState() {
  return { schemaVersion:1, settings:{...DEFAULT_SETTINGS}, mode:'focus', timer:createTimer(1500), tasks:[], records:[], activeTaskId:null, session:null, totals:{ completed:0, focusSeconds:0 } }
}
function advance(state,now) {
  if (state.timer.status !== 'running') return state
  const timer = tickTimer(state.timer,now)
  if (timer.status !== 'finished') return timer.remaining === state.timer.remaining ? state : {...state,timer}
  let next = {...state,timer,session:null}
  if (state.mode === 'focus' && state.session && !state.records.some(x => x.id === state.session.id)) {
    const record = {...state.session, completedAt:state.timer.deadline, durationSeconds:state.timer.duration}
    next = {...next, records:[record,...state.records].slice(0,MAX_RECORDS), totals:{ completed:state.totals.completed+1, focusSeconds:state.totals.focusSeconds+record.durationSeconds }}
  }
  if (state.tasks.find(x => x.id === next.activeTaskId)?.done) next.activeTaskId = null
  return next
}
/** @param {import('./types').PomodoroState} previous
 * @returns {import('./types').PomodoroState} */
export function transition(previous,action) {
  if (!timestamp(action.now)) fail('无效的时间。')
  const state = advance(previous,action.now)
  const seconds = mode => state.settings[modes[mode]] * 60
  switch (action.type) {
    case 'tick': return state
    case 'start': {
      if (state.timer.status === 'running') return state
      if (!validId(action.id) || state.records.some(x => x.id === action.id)) fail('无效或重复的专注编号。')
      const task = state.tasks.find(x => x.id === state.activeTaskId && !x.done)
      const session = state.session || {id:action.id, startedAt:action.now, taskId:task?.id || null, taskTitle:task?.title || '自由专注'}
      return {...state,session,timer:startTimer(state.timer,action.now)}
    }
    case 'pause': return {...state,timer:pauseTimer(state.timer,action.now)}
    case 'reset':
    case 'mode': {
      const mode = action.type === 'mode' ? action.mode : state.mode
      if (!Object.hasOwn(modes,mode)) fail('未知的计时模式。')
      if (action.type === 'mode' && mode === state.mode) return state
      if (state.session && !action.discard) fail('请先确认是否放弃本次计时。')
      const activeTaskId = state.tasks.find(x => x.id === state.activeTaskId && !x.done)?.id || null
      return {...state,mode,activeTaskId,session:null,timer:createTimer(seconds(mode))}
    }
    case 'task-add': {
      const title = typeof action.title === 'string' ? action.title.trim() : ''
      if (!validTitle(title)) fail('任务名称须为 1–120 个字符。')
      if (state.tasks.length >= MAX_TASKS) fail('最多保留 100 项任务，请先清理旧任务。')
      if (!validId(action.id) || state.tasks.some(x => x.id === action.id)) fail('任务编号无效。')
      const task = {id:action.id,title,done:false,createdAt:action.now,completedAt:null}
      return {...state,tasks:[...state.tasks,task],activeTaskId:state.activeTaskId || (state.session ? null : task.id)}
    }
    case 'task-toggle': {
      if (!state.tasks.some(x => x.id === action.id)) fail('任务不存在。')
      const tasks = state.tasks.map(x => x.id === action.id ? {...x,done:!x.done,completedAt:x.done ? null : action.now} : x)
      const activeTaskId = !state.session && tasks.find(x => x.id === state.activeTaskId)?.done ? null : state.activeTaskId
      return {...state,tasks,activeTaskId}
    }
    case 'task-select': {
      if (state.session) fail('本次计时的任务已锁定，结束后再切换。')
      if (action.id !== null && !state.tasks.some(x => x.id === action.id && !x.done)) fail('请选择未完成的任务。')
      return {...state,activeTaskId:action.id}
    }
    case 'task-remove': {
      if (state.session?.taskId === action.id) fail('本次计时结束后才能删除该任务。')
      return {...state,tasks:state.tasks.filter(x => x.id !== action.id),activeTaskId:state.activeTaskId === action.id ? null : state.activeTaskId}
    }
    case 'settings': {
      const settings = settingsOf(action.settings)
      const changed = Object.values(modes).some(key => settings[key] !== state.settings[key])
      if (state.session && changed) fail('请结束或重置本次计时后再修改时长。')
      return {...state,settings,timer:changed ? createTimer(settings[modes[state.mode]]*60) : state.timer}
    }
    default: fail('未知操作。')
  }
}

// Reject unknown/corrupt snapshots rather than silently overwriting their bytes.
/** @returns {import('./types').PomodoroState} */
export function readSnapshot(raw) {
  if (raw === null || raw === '') return createState()
  if (typeof raw !== 'string' || raw.length > 3_000_000) fail('存档无法读取。')
  const x = JSON.parse(raw)
  if (x?.schemaVersion !== 1 || !Object.hasOwn(modes,x.mode)) fail('存档版本或模式不受支持。')
  const settings = settingsOf(x.settings)
  if (!Array.isArray(x.tasks) || x.tasks.length > MAX_TASKS || !Array.isArray(x.records) || x.records.length > MAX_RECORDS) fail('存档列表异常。')
  const sessionOf = item => {
    if (!item || !validId(item.id) || !timestamp(item.startedAt) || !validTitle(item.taskTitle) || !(item.taskId === null || validId(item.taskId))) fail('专注记录异常。')
    return {id:item.id,startedAt:item.startedAt,taskId:item.taskId,taskTitle:item.taskTitle}
  }
  const tasks = x.tasks.map(t => {
    if (!t || !validId(t.id) || !validTitle(t.title) || typeof t.done !== 'boolean' || !timestamp(t.createdAt) || !(t.done ? timestamp(t.completedAt) && t.completedAt >= t.createdAt : t.completedAt === null)) fail('任务存档异常。')
    return {id:t.id,title:t.title,done:t.done,createdAt:t.createdAt,completedAt:t.completedAt}
  })
  const records = x.records.map(r => {
    const session = sessionOf(r)
    if (!timestamp(r.completedAt) || r.completedAt < r.startedAt || !integer(r.durationSeconds,1,10800)) fail('完成记录异常。')
    return {...session,completedAt:r.completedAt,durationSeconds:r.durationSeconds}
  })
  if (new Set(tasks.map(t=>t.id)).size !== tasks.length || new Set(records.map(r=>r.id)).size !== records.length) fail('存档编号重复。')
  const t = x.timer
  if (!t || !['idle','running','paused','finished'].includes(t.status) || t.duration !== settings[modes[x.mode]]*60 || !integer(t.remaining,0,t.duration) || (t.status === 'running' ? !timestamp(t.deadline) : t.deadline !== null) || (t.status === 'finished' && t.remaining !== 0) || (t.status === 'idle' && t.remaining !== t.duration) || (['running','paused'].includes(t.status) && t.remaining === 0)) fail('计时存档异常。')
  const session = x.session === null ? null : sessionOf(x.session)
  if (Boolean(session) !== ['running','paused'].includes(t.status) || (session && records.some(r=>r.id === session.id)) || (session && t.status === 'running' && t.deadline < session.startedAt)) fail('计时与记录不一致。')
  if (!x.totals || !integer(x.totals.completed,records.length,Number.MAX_SAFE_INTEGER) || !integer(x.totals.focusSeconds,records.reduce((n,r)=>n+r.durationSeconds,0),Number.MAX_SAFE_INTEGER)) fail('累计收获存档异常。')
  return {schemaVersion:1,settings,mode:x.mode,timer:{duration:t.duration,remaining:t.remaining,status:t.status,deadline:t.deadline},tasks,records,session,activeTaskId:tasks.some(t=>t.id === x.activeTaskId) ? x.activeTaskId : null,totals:{completed:x.totals.completed,focusSeconds:x.totals.focusSeconds}}
}
export function summarise(state,now) {
  const today = dayKey(now)
  const week = Array.from({length:7},(_,i)=>({day:dayKey(now-(6-i)*86400000),count:0,seconds:0}))
  for (const record of state.records) {
    const item = week.find(x=>x.day === dayKey(record.completedAt))
    if (item) { item.count++; item.seconds += record.durationSeconds }
  }
  const last = week[6]
  return {todayCount:last.count,todaySeconds:last.seconds,todayTasks:state.tasks.filter(t=>t.done && dayKey(t.completedAt) === today).length,totalCompleted:state.totals.completed,totalSeconds:state.totals.focusSeconds,week}
}
