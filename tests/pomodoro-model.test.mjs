import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createState, transition, readSnapshot, summarise, dayKey, MAX_RECORDS } from '../examples/pomodoro/core/model.mjs'
const time = Date.parse('2026-12-03T10:00:00+08:00')
const run = (state,type,data={},now=time) => transition(state,{...data,type,now})
const fast = () => run(createState(),'settings',{settings:{focusMinutes:1,shortMinutes:1,longMinutes:1,dailyGoal:4}})
test('focus completion after a delayed tick records its deadline once and awards one tomato',()=>{
  let s=run(fast(),'start',{id:'s1'})
  s=run(s,'tick',{},time+90000)
  assert.equal(s.records.length,1);assert.equal(s.records[0].completedAt,time+60000)
  assert.equal(s.totals.completed,1);assert.equal(s.totals.focusSeconds,60)
  s=run(s,'tick',{},time+100000);assert.equal(s.records.length,1)
  assert.deepEqual(readSnapshot(JSON.stringify(s)),s)
})
test('paused snapshot survives reload; resumed focus records active duration rather than wall time',()=>{
  let s=run(fast(),'start',{id:'s1'})
  s=run(s,'pause',{},time+20000);s=readSnapshot(JSON.stringify(s))
  assert.equal(s.timer.remaining,40)
  s=run(s,'start',{id:'resume'},time+120000)
  assert.equal(s.session.id,'s1')
  s=run(s,'tick',{},time+160000);assert.equal(s.records[0].durationSeconds,60)
  assert.equal(s.records[0].completedAt,time+160000)
})
test('overdue restored session completes once across repeated reloads',()=>{
  const raw=JSON.stringify(run(fast(),'start',{id:'s1'}))
  let s=run(readSnapshot(raw),'tick',{},time+120000)
  s=run(readSnapshot(JSON.stringify(s)),'tick',{},time+180000)
  assert.equal(s.totals.completed,1);assert.equal(s.records.length,1)
})
test('short and long breaks produce neither focus records nor tomatoes',()=>{
  for(const mode of ['short','long']){
    let s=run(fast(),'mode',{mode});s=run(s,'start',{id:mode});s=run(s,'tick',{},time+60000)
    assert.equal(s.timer.status,'finished');assert.equal(s.records.length,0);assert.equal(s.totals.completed,0)
  }
})
test('reset and mode switch require explicit discard and keep tasks',()=>{
  let s=run(fast(),'task-add',{id:'t1',title:'练习吉他'});s=run(s,'start',{id:'s1'})
  assert.throws(()=>run(s,'reset'));assert.throws(()=>run(s,'mode',{mode:'short'}))
  s=run(s,'reset',{discard:true},time+10000)
  assert.equal(s.tasks.length,1);assert.equal(s.timer.status,'idle');assert.equal(s.records.length,0)
  assert.equal(s.totals.completed,0)
})
test('task locking preserves session snapshot and history after deletion',()=>{
  let s=run(fast(),'task-add',{id:'t1',title:'  读书  '});s=run(s,'start',{id:'s1'})
  assert.throws(()=>run(s,'task-select',{id:null}));assert.throws(()=>run(s,'task-remove',{id:'t1'}))
  s=run(s,'task-toggle',{id:'t1'},time+1000)
  assert.equal(s.session.taskTitle,'读书')
  s=run(s,'tick',{},time+60000);assert.equal(s.activeTaskId,null)
  s=run(s,'task-remove',{id:'t1'},time+60001)
  assert.equal(s.tasks.length,0);assert.equal(s.records[0].taskTitle,'读书')
})
test('changing duration is blocked during a session; daily goal can still change',()=>{
  const s=run(fast(),'start',{id:'s1'})
  assert.throws(()=>run(s,'settings',{settings:{...s.settings,focusMinutes:25}}))
  const next=run(s,'settings',{settings:{...s.settings,dailyGoal:8}})
  assert.equal(next.settings.dailyGoal,8);assert.deepEqual(next.timer,s.timer)
  for(const value of [0,181,1.5,NaN]) assert.throws(()=>run(fast(),'settings',{settings:{...s.settings,focusMinutes:value}}))
})
test('task limits, empty titles, and duplicate IDs are enforced',()=>{
  let s=fast()
  for(const title of ['', ' ', 'x'.repeat(121)]) assert.throws(()=>run(s,'task-add',{id:'t',title}))
  for(let n=0;n<100;n++)s=run(s,'task-add',{id:`t${n}`,title:`任务${n}`})
  assert.throws(()=>run(s,'task-add',{id:'next',title:'任务'}));assert.equal(s.tasks.length,100)
})
test('Beijing day attribution uses completion deadline across midnight and week boundaries',()=>{
  const start=Date.parse('2026-12-03T23:59:30+08:00')
  let s=run(fast(),'start',{id:'s1'},start)
  s=run(s,'tick',{},start+180000)
  assert.equal(dayKey(s.records[0].completedAt),'2026-12-04')
  const stats=summarise(s,start+180000)
  assert.equal(stats.todayCount,1);assert.equal(stats.week[6].day,'2026-12-04');assert.equal(stats.week[0].day,'2026-11-28')
  assert.equal(summarise(s,start).todayCount,0)
})
test('record retention preserves lifetime rewards and focus totals',()=>{
  let s=fast()
  for(let n=0;n<MAX_RECORDS+1;n++){
    const now=time+n*61000
    s=run(s,'start',{id:`s${n}`},now);s=run(s,'tick',{},now+60000)
  }
  assert.equal(s.records.length,MAX_RECORDS);assert.equal(s.totals.completed,MAX_RECORDS+1)
  assert.equal(s.totals.focusSeconds,(MAX_RECORDS+1)*60)
  assert.equal(readSnapshot(JSON.stringify(s)).totals.completed,MAX_RECORDS+1)
})
test('corrupt, unknown-version, inconsistent and duplicate snapshots are rejected',()=>{
  const s=run(fast(),'start',{id:'s1'})
  for(const modify of [x=>{x.schemaVersion=9},x=>{x.mode='bad'},x=>{x.session=null},x=>{x.timer.remaining=0},x=>{x.timer.deadline=null},x=>{x.totals.completed=-1},x=>{x.tasks=[{id:'x'}]}]){
    const x=structuredClone(s);modify(x);assert.throws(()=>readSnapshot(JSON.stringify(x)))
  }
  assert.throws(()=>readSnapshot('{'));assert.deepEqual(readSnapshot(null),createState())
  const done=run(s,'tick',{},time+60000);done.records.push({...done.records[0]});done.totals.completed=2;done.totals.focusSeconds=120
  assert.throws(()=>readSnapshot(JSON.stringify(done)))
})
test('repeated start while running is idempotent and restarting finished uses a new ID',()=>{
  let s=run(fast(),'start',{id:'s1'});s=run(s,'start',{id:'s2'},time+1000)
  assert.equal(s.session.id,'s1');assert.equal(s.timer.deadline,time+60000)
  s=run(s,'tick',{},time+60000)
  assert.throws(()=>run(s,'start',{id:'s1'},time+61000))
  s=run(s,'start',{id:'s2'},time+61000);assert.equal(s.timer.remaining,60)
})
