<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { SfButton, SfPanel, SfInput, SfCheckbox, SfSelect, SfProgress, SfTabs, SfDialog, SfTimerDisplay } from '../../styles/pixel-art'
import tokens from '../../styles/pixel-art/tokens.json'
import '../../styles/pixel-art/tokens.css'
import '../../styles/pixel-art/components.css'
import '../../styles/pixel-art/fonts.css'
import { createTimer, startTimer, pauseTimer, resetTimer, tickTimer } from '../../examples/pomodoro/core/timer.mjs'
const accent = ref('tomato')
const state = ref('normal')
// SfSelect emits strings; narrow the values before sending them to Button.
const variant = ref('primary')
const size = ref('medium')
const buttonVariant = computed(() => variant.value === 'secondary' || variant.value === 'quiet' || variant.value === 'danger' ? variant.value : 'primary')
const buttonSize = computed(() => size.value === 'small' || size.value === 'large' ? size.value : 'medium')
const input = ref('完成一个小目标')
const checked = ref(false)
const selection = ref('focus')
const selectedTab = ref('focus')
const progress = ref(40)
const open = ref(false)
const clicks = ref(0)
const timer = ref(createTimer(25 * 60))
const timerMessage = ref('计时逻辑位于业务目录；展示组件只接收秒数和事件。')
const disabled = computed(() => state.value === 'disabled')
const loading = computed(() => state.value === 'loading')
const error = computed(() => state.value === 'error' ? '这是错误状态示例，请检查输入。' : undefined)
const modes = [{value:'focus',label:'专注'},{value:'short',label:'短休息'},{value:'long',label:'长休息'},{value:'disabled',label:'不可选示例',disabled:true}]
const tabs = [{value:'focus',label:'专注'},{value:'locked',label:'禁用',disabled:true},{value:'rest',label:'休息'}]
const tokenEntries = Object.entries(tokens.tokens)
const cssSnippet = computed(() => `<div class="sf-theme-meadow"${accent.value === 'tomato' ? ' data-sf-accent="tomato"' : ''}>\n  <SfButton variant="${variant.value}" size="${size.value}"${loading.value ? ' loading' : ''}${disabled.value ? ' disabled' : ''}>开始专注</SfButton>\n</div>`)
function reset(seconds = timer.value.duration) { timer.value = resetTimer(timer.value, seconds); timerMessage.value = '已重置，等待开始。' }
const interval = setInterval(() => {
  const previousStatus = timer.value.status
  timer.value = tickTimer(timer.value, Date.now())
  if (previousStatus === 'running' && timer.value.status === 'finished') timerMessage.value = '本段计时已完成。'
}, 200)
onUnmounted(() => clearInterval(interval))
</script>

<template>
  <div class="sf-theme-meadow sf-workbench" :data-sf-accent="accent">
    <header class="sf-workbench__intro"><p class="sf-help">MEADOW DESIGN SYSTEM · 0.1.0-candidate.2</p><h1>田园风格组件工作台</h1><p>主视觉已确认。这里展示首批候选组件、实际参数和交互；浏览器视觉验收仍待补齐。</p></header>
    <SfPanel title="预览参数"><div class="sf-workbench__controls"><SfSelect v-model="accent" label="主题强调" :options="[{value:'tomato',label:'番茄主题'},{value:'meadow',label:'通用田园'}]"/><SfSelect v-model="state" label="状态" :options="[{value:'normal',label:'正常'},{value:'disabled',label:'禁用'},{value:'loading',label:'加载'},{value:'error',label:'错误'}]"/><SfSelect v-model="variant" label="按钮类型" :options="[{value:'primary',label:'主要'},{value:'secondary',label:'次要'},{value:'quiet',label:'轻量'},{value:'danger',label:'危险操作'}]"/><SfSelect v-model="size" label="按钮大小" :options="[{value:'small',label:'小'},{value:'medium',label:'中'},{value:'large',label:'大'}]"/></div></SfPanel>
    <div class="sf-workbench__grid">
      <SfPanel title="Button / Panel"><div class="sf-workbench__stack"><div class="sf-workbench__row"><SfButton :variant="buttonVariant" :size="buttonSize" :disabled="disabled" :loading="loading" @click="clicks++">开始专注</SfButton><SfButton variant="secondary" :disabled="disabled" @click="clicks = 0">清空计数</SfButton></div><p class="sf-help" role="status">已响应 {{ clicks }} 次点击。禁用及加载时不会响应正常点击。</p><pre class="sf-workbench__code"><code>{{ cssSnippet }}</code></pre></div><template #footer><span class="sf-help">使用面板标题、正文与 footer 插槽。</span></template></SfPanel>
      <SfPanel title="Input / Checkbox / Select"><div class="sf-workbench__stack"><SfInput v-model="input" label="当前目标" help="支持中文输入，标签与错误信息关联。" :disabled="disabled" :error="error"/><SfCheckbox v-model="checked" label="标记目标已完成" :disabled="disabled"/><SfSelect v-model="selection" label="计时模式" :options="modes" :disabled="disabled" :error="error"/><p class="sf-help">输入值：{{ input || '（空）' }}；完成：{{ checked ? '是' : '否' }}。</p></div></SfPanel>
      <SfPanel title="Tabs / Progress"><div class="sf-workbench__stack"><SfTabs v-model="selectedTab" label="计时信息" :items="tabs"><template #focus>专注内容面板。左右方向键切换，Home / End 跳到首尾，自动跳过禁用项。</template><template #rest>休息内容面板。焦点与选择一起移动。</template></SfTabs><SfProgress label="今日目标进度" :value="progress"/><label class="sf-label" for="sf-progress-control">调整进度（{{ progress }}）<input id="sf-progress-control" v-model.number="progress" class="sf-workbench__range" type="range" min="0" max="100"></label><SfProgress label="未知进度" :show-value="true"/></div></SfPanel>
      <SfPanel title="Dialog"><div class="sf-workbench__stack"><p>原生 HTML dialog 提供模态基础；组件管理标题、取消事件和关闭后的焦点恢复。</p><SfButton :disabled="disabled" @click="open = true">打开设置示例</SfButton><p class="sf-help">DOM 测试能检查组件契约；真实浏览器的焦点陷阱、背景不可交互和视觉需另验收。</p></div><SfDialog v-model:open="open" title="专注设置" description="这是组件交互样例，不会更改业务数据。"><SfCheckbox v-model="checked" label="启用完成提醒（示例）"/><template #footer><SfButton variant="secondary" @click="open = false">取消</SfButton><SfButton @click="open = false">完成</SfButton></template></SfDialog></SfPanel>
      <SfPanel title="TimerDisplay · 业务无关展示"><div class="sf-workbench__stack"><SfTimerDisplay :remaining-seconds="timer.remaining" :running="timer.status === 'running'" :disabled="disabled" @start="timer = startTimer(timer, Date.now())" @pause="timer = pauseTimer(timer, Date.now())" @reset="reset()"><template #caption>皮肤不负责计时；从截止时间计算剩余秒数。</template></SfTimerDisplay><p class="sf-help" role="status">{{ timerMessage }}</p><div class="sf-workbench__row"><SfButton size="small" variant="secondary" @click="reset(25 * 60)">25 分钟</SfButton><SfButton size="small" variant="secondary" @click="reset(5 * 60)">短休息</SfButton><SfButton size="small" variant="secondary" @click="reset(15 * 60)">长休息</SfButton><SfButton size="small" variant="quiet" @click="reset(5)">5 秒验收样例</SfButton></div></div></SfPanel>
      <SfPanel title="状态与排版"><div class="sf-workbench__stack"><p>正文使用系统中文字体，16px 起；像素字体限定在数字或短标题。</p><p class="sf-help">辅助说明使用同一语义 Token，不直接定义另一套颜色。</p><p class="sf-error">错误：除颜色外必须提供明确文字。</p><SfButton disabled>禁用状态</SfButton><SfButton loading>正在处理</SfButton><p class="sf-help">减少动效模式下移除过渡。悬停、按下、键盘焦点需在真实浏览器查看。</p></div></SfPanel>
    </div>
    <SfPanel title="Design Tokens"><p class="sf-help">以下值由 tokens.json 生成 CSS；调色板切换仅覆盖业务主题强调色。</p><div class="sf-workbench__tokens"><article v-for="[name, token] in tokenEntries" :key="name"><i v-if="token.type === 'color'" :style="{ background: `var(--sf-${name})` }"></i><code>--sf-{{ name }}</code><span>{{ token.value }}</span></article></div></SfPanel>
  </div>
</template>

<style>
.sf-workbench{padding:var(--sf-space-6);border:var(--sf-border-width) solid var(--sf-color-border-subtle);border-radius:var(--sf-radius-panel)}.sf-workbench__intro{margin-bottom:var(--sf-space-8)}.sf-workbench__intro h1{font-size:var(--sf-font-size-heading);font-weight:var(--sf-font-weight-strong);margin:var(--sf-space-3) 0 var(--sf-space-4);line-height:var(--sf-line-height-tight)}.sf-workbench__intro>p:last-child{font-size:var(--sf-font-size-body);line-height:var(--sf-line-height-body);margin:0}.sf-workbench__controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sf-space-4)}.sf-workbench__grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sf-space-6);margin:var(--sf-space-6) 0}.sf-workbench__stack{display:grid;gap:var(--sf-space-5)}.sf-workbench__stack>p{margin:0}.sf-workbench__row{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sf-space-4)}.sf-workbench__code{margin:0;max-width:var(--sf-control-width);overflow:auto;font-family:var(--sf-font-display);font-size:var(--sf-font-size-xs);line-height:var(--sf-line-height-body);padding:var(--sf-space-3);border:var(--sf-border-width) solid var(--sf-color-border-subtle);background:var(--sf-color-surface-muted);color:var(--sf-color-text)}.sf-workbench__range{display:block;accent-color:var(--sf-color-progress);width:var(--sf-control-width);min-height:var(--sf-control-height)}.sf-workbench__tokens{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sf-space-3);margin-top:var(--sf-space-5)}.sf-workbench__tokens article{padding:var(--sf-space-3);border:var(--sf-border-width) solid var(--sf-color-border-subtle);display:flex;align-items:center;gap:var(--sf-space-3);flex-wrap:wrap;font-size:var(--sf-font-size-xs);min-width:0;overflow-wrap:anywhere}.sf-workbench__tokens i{width:var(--sf-space-5);height:var(--sf-space-5);border:var(--sf-border-width) solid var(--sf-color-border);flex-shrink:0}.sf-workbench__tokens code{font-family:var(--sf-font-display);color:var(--sf-color-text)}.sf-workbench__tokens span{color:var(--sf-color-muted);overflow-wrap:anywhere}
@media(max-width:48rem){.sf-workbench{padding:var(--sf-space-4)}.sf-workbench__controls,.sf-workbench__grid,.sf-workbench__tokens{grid-template-columns:1fr}.sf-workbench__grid{gap:var(--sf-space-5)}}
</style>
