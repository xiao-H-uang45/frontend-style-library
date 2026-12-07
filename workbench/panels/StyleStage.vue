<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
} from '../../core/index.ts'
import NightHandheldFrame from '../../styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.vue'
import NightMilestone from '../../styles/night-handheld/v2/extensions/NightMilestone/NightMilestone.vue'
import { useWorkbenchDemoTimer } from '../fixtures/demoTimer.ts'

export type WorkbenchStyleId = 'pixel-art' | 'night-handheld' | 'soft-aura'
export type WorkbenchUiState =
  | 'normal'
  | 'disabled'
  | 'loading'
  | 'error'
  | 'long-zh'
  | 'empty'
  | 'reduced-motion'

export interface StyleStageProps {
  styleId: WorkbenchStyleId
  styleName: string
  styleVersion?: string
  styleStatus: string
  themeClass: string
  genreHint: string
  accent: string | null
  uiState: WorkbenchUiState
}

const props = defineProps<StyleStageProps>()

// Interactive local state for sandbox widgets (strictly demo state inside workbench)
const clickCount = ref(0)
const dialogOpen = ref(false)
const simpleDialogOpen = ref(false)
const closeOnBackdrop = ref(true)
const dialogNote = ref('完成今日第 2 轮阅读与复盘笔记')
const lastEvent = ref('尚未触发交互')

// Forms group state
const taskTitle = ref('整理本周前端风格库迁入清单')
const dueDate = ref('2026-12-07')
const reminderChecked = ref(true)
const selectAllChecked = ref(false)
const selectAllIndeterminate = ref(true)
const rhythm = ref('focus-25')

// Feedback & Navigation state
const progressValue = ref(68)
const activeTab = ref('focus')

// Demo timer driver (external to SfTimerDisplay)
const demoTimer = useWorkbenchDemoTimer(1500)

const isDisabled = computed(() => props.uiState === 'disabled')
const isLoading = computed(() => props.uiState === 'loading')
const isError = computed(() => props.uiState === 'error')
const isLongZh = computed(() => props.uiState === 'long-zh')
const isEmpty = computed(() => props.uiState === 'empty')
const isReducedMotion = computed(() => props.uiState === 'reduced-motion')
const isHandheld = computed(() => props.styleId === 'night-handheld')
const isDraft = computed(() => props.styleStatus === 'Draft')

watch(
  () => props.uiState,
  next => {
    if (next === 'empty') {
      taskTitle.value = ''
      dueDate.value = ''
      rhythm.value = ''
      progressValue.value = 0
      demoTimer.reset(0)
    } else if (next === 'long-zh') {
      taskTitle.value = '在桌面与 390px 移动端窄屏下验证超长中文表单输入、下拉选项、标签页与倒计时零横向溢出表现'
      dueDate.value = '2026-12-07'
      rhythm.value = 'focus-25'
      progressValue.value = 72
      if (demoTimer.remainingSeconds.value === 0) demoTimer.reset(1500)
    } else {
      if (!taskTitle.value) taskTitle.value = '整理本周前端风格库迁入清单'
      if (!dueDate.value) dueDate.value = '2026-12-07'
      if (!rhythm.value) rhythm.value = 'focus-25'
      if (progressValue.value === 0) progressValue.value = 68
      if (demoTimer.remainingSeconds.value === 0) demoTimer.reset(1500)
    }
  }
)

const primaryLabel = computed(() =>
  isLongZh.value ? '立即开启下一轮二十五分钟专注番茄并同步保存当前学习阶段记录' : '开始专注'
)
const secondaryLabel = computed(() =>
  isLongZh.value ? '查看完整历史统计与本周复盘清单' : '查看记录'
)
const quietLabel = computed(() => (isLongZh.value ? '稍后再提醒我处理该事项' : '稍后处理'))
const dangerLabel = computed(() => (isLongZh.value ? '彻底重置当前本地草稿并清空输入' : '重置草稿'))

const panelTitle = computed(() =>
  isLongZh.value
    ? '超长中文标题压测：全量 10+2 件 V2 资产在三流派皮肤下的换行与对齐表现验证'
    : '今日学习面板（SfPanel）'
)

const panelBody = computed(() => {
  if (isEmpty.value) return '当前暂无学习记录（empty 空态展示：保持结构留白与清晰提示）。'
  if (isLongZh.value) {
    return '这段用于压测超长中文在桌面宽屏与移动 390px 窄屏下的折行、行高、留白与零横向溢出表现：同一份 10 件 core 模具源码无需任何风格条件判断，即可同时驱动复古田园像素破口、钴蓝实体掌机 3D 键帽与现代柔光磨砂胶囊三种迥异流派。'
  }
  return '本面板由 core/components/SfPanel 渲染，零风格条件分支；表面材质、标题装饰与阴影深度全部由当前风格的 tokens.json 与 skin.css 注入。'
})

const selectOptions = computed(() => [
  {
    value: 'focus-25',
    label: isLongZh.value ? '标准二十五分钟深度专注节奏（含五分钟休整）' : '标准专注 · 25 分钟'
  },
  {
    value: 'deep-45',
    label: isLongZh.value ? '进阶四十五分钟连续阅读与笔记整理节奏' : '深度阅读 · 45 分钟'
  },
  {
    value: 'locked-mode',
    label: '离线归档模式（禁用选项）',
    disabled: true
  },
  {
    value: 'break-5',
    label: '短休恢复 · 5 分钟'
  }
])

const tabItems = computed(() => [
  { value: 'focus', label: isLongZh.value ? '专注计划总览' : '专注' },
  { value: 'locked', label: '已锁定', disabled: true },
  { value: 'review', label: isLongZh.value ? '每日复盘记录' : '复盘' },
  { value: 'archive', label: '归档' }
])

const dialogTitle = computed(() =>
  isLongZh.value
    ? '超长模态标题压测：Reka UI 焦点陷阱、Portal 主题自动穿透与背景隔离确认弹窗'
    : '会话设置确认（Reka UI SfDialog）'
)

const dialogDescription = computed(() =>
  isLongZh.value
    ? '当弹窗通过 DialogPortal 挂载到 document.body 时，SfDialog 会自动读取祖先容器的 data-sf-theme 与 data-sf-accent，保证像素破口、掌机深色屏框或现代磨砂毛玻璃 100% 生效且不污染 :root。'
    : '支持 Tab / Shift+Tab 焦点循环、Escape 关闭并恢复触发焦点，以及背景隔离与遮罩点击策略控制。'
)

const inputError = computed(() => (isError.value ? '错误态示例：请输入至少 2 个字的专注目标' : undefined))
const dateError = computed(() => (isError.value ? '错误态示例：截止日期不能为空或早于今天' : undefined))
const selectError = computed(() => (isError.value ? '错误态示例：请选择一个可用的专注节奏' : undefined))

const effectiveProgress = computed<number | undefined>(() =>
  isLoading.value ? undefined : progressValue.value
)

const timerDisplaySeconds = computed(() =>
  isEmpty.value ? 0 : demoTimer.remainingSeconds.value
)

function handleButtonClick(label: string) {
  clickCount.value += 1
  lastEvent.value = `点击了「${label}」（累计 ${clickCount.value} 次）`
}

function handleSaveDialog() {
  lastEvent.value = `已保存表单内容：「${dialogNote.value || '（空）'}」`
  dialogOpen.value = false
}

function handleDialogClosed() {
  if (!lastEvent.value.startsWith('已保存')) {
    lastEvent.value = '弹窗已关闭，焦点应已自动返回触发按钮'
  }
}

function handleTimerStart() {
  demoTimer.start()
  lastEvent.value = '倒计时开始（由 workbench/fixtures/demoTimer.ts 外部驱动）'
}

function handleTimerPause() {
  demoTimer.pause()
  lastEvent.value = '倒计时已暂停'
}

function handleTimerReset(seconds = 1500) {
  demoTimer.reset(seconds)
  lastEvent.value = `倒计时已重置为 ${seconds} 秒`
}
</script>

<template>
  <div
    class="wb-stage"
    :class="[themeClass, { 'wb-stage--handheld': isHandheld, 'wb-stage--soft': styleId === 'soft-aura' }]"
    :data-sf-theme="styleId"
    :data-sf-accent="accent || undefined"
    :data-sf-reduced-motion="isReducedMotion ? 'true' : undefined"
    :data-wb-stage="styleId"
  >
    <div class="wb-stage__banner">
      <div class="wb-stage__title-wrap">
        <div class="wb-stage__title-row">
          <h3 class="wb-stage__name">{{ styleName }}</h3>
          <span
            class="wb-stage__status"
            :class="isDraft ? 'wb-stage__status--draft' : 'wb-stage__status--impl'"
          >
            <template v-if="styleVersion">{{ styleVersion }} </template>{{ styleStatus }}<template v-if="isDraft"> · 对照皮肤</template>
          </span>
        </div>
        <p class="wb-stage__genre">{{ genreHint }}</p>
      </div>
      <span class="wb-stage__tag">
        .{{ themeClass.split(' ').join('.') }}
        <template v-if="accent"> · accent={{ accent }}</template>
      </span>
    </div>

    <!-- night-handheld wraps all molds inside its real V2 NightHandheldFrame hardware extension shell -->
    <component
      :is="isHandheld ? NightHandheldFrame : 'div'"
      :label="isHandheld ? '夜读掌机全量交互演示机身' : undefined"
      :class="isHandheld ? undefined : 'wb-stage__inner'"
    >
      <div class="wb-stage__inner">
        <!-- Module 1: Buttons & Panel -->
        <div class="wb-stage__group" data-wb-module="buttons-panel">
          <h4 class="wb-stage__group-title">一、按钮与面板（SfButton + SfPanel）</h4>
          <div class="wb-btn-row">
            <SfButton
              variant="primary"
              size="medium"
              :disabled="isDisabled"
              :loading="isLoading"
              data-wb-btn="primary-md"
              @click="handleButtonClick('Primary')"
            >
              {{ primaryLabel }}
            </SfButton>
            <SfButton
              variant="secondary"
              size="medium"
              :disabled="isDisabled"
              :loading="isLoading"
              data-wb-btn="secondary-md"
              @click="handleButtonClick('Secondary')"
            >
              {{ secondaryLabel }}
            </SfButton>
            <SfButton
              variant="quiet"
              size="medium"
              :disabled="isDisabled"
              :loading="isLoading"
              data-wb-btn="quiet-md"
              @click="handleButtonClick('Quiet')"
            >
              {{ quietLabel }}
            </SfButton>
            <SfButton
              variant="danger"
              size="medium"
              :disabled="isDisabled"
              :loading="isLoading"
              data-wb-btn="danger-md"
              @click="handleButtonClick('Danger')"
            >
              {{ dangerLabel }}
            </SfButton>
          </div>

          <div class="wb-btn-row">
            <SfButton variant="primary" size="small" :disabled="isDisabled" :loading="isLoading" @click="handleButtonClick('Small')">
              Small
            </SfButton>
            <SfButton variant="primary" size="medium" :disabled="isDisabled" :loading="isLoading" @click="handleButtonClick('Medium')">
              Medium
            </SfButton>
            <SfButton variant="primary" size="large" :disabled="isDisabled" :loading="isLoading" @click="handleButtonClick('Large')">
              Large
            </SfButton>
          </div>

          <div class="wb-guard-strip" aria-label="受保护语义色校验条">
            <span>计数：<strong>{{ clickCount }}</strong></span>
            <span class="wb-guard-chip"><i class="wb-swatch" style="background: var(--sf-color-accent)" />accent</span>
            <span class="wb-guard-chip"><i class="wb-swatch" style="background: var(--sf-color-focus)" />focus</span>
            <span class="wb-guard-chip"><i class="wb-swatch" style="background: var(--sf-color-timer)" />timer</span>
            <span class="wb-guard-chip"><i class="wb-swatch" style="background: var(--sf-color-progress)" />progress</span>
          </div>

          <SfPanel :title="panelTitle">
            <template #actions>
              <SfButton variant="secondary" size="small" :disabled="isDisabled" @click="handleButtonClick('面板操作')">
                筛选
              </SfButton>
            </template>
            <p>{{ panelBody }}</p>
            <template #footer>
              <span class="wb-status-line">{{ lastEvent }}</span>
              <SfButton variant="quiet" size="small" :disabled="isDisabled" @click="clickCount = 0; lastEvent = '已清空计数'">
                清零
              </SfButton>
            </template>
          </SfPanel>
        </div>

        <!-- Module 2: Form Controls Group -->
        <div class="wb-stage__group" data-wb-module="forms">
          <h4 class="wb-stage__group-title">二、表单控件组（SfInput / SfDateInput / SfCheckbox / SfSelect）</h4>
          <div class="wb-form-grid">
            <SfInput
              v-model="taskTitle"
              :label="isLongZh ? '超长表单项标签压测：本次学习计划或专注事项标题' : '专注目标（SfInput）'"
              placeholder="请输入中文任务标题"
              help="原生语义输入 · 自动绑定 aria-describedby"
              :error="inputError"
              :disabled="isDisabled"
              required
              :data-wb-input="styleId"
            />

            <SfDateInput
              v-model="dueDate"
              label="截止日期（SfDateInput · 原生 date）"
              min="2026-01-01"
              max="2027-12-31"
              help="保留真机原生日期选择体验"
              :error="dateError"
              :disabled="isDisabled"
              :data-wb-date="styleId"
            />

            <SfSelect
              v-model="rhythm"
              label="专注节奏（SfSelect · 箭头居中）"
              placeholder="请选择专注时长"
              :options="selectOptions"
              :error="selectError"
              :disabled="isDisabled"
              :data-wb-select="styleId"
            />

            <div class="wb-checkbox-stack">
              <SfCheckbox
                v-model="reminderChecked"
                :label="isLongZh ? '开启完成后柔和文字提示并保留原生键盘空格勾选反馈' : '完成后静默提示（SfCheckbox）'"
                :disabled="isDisabled"
              />
              <div class="wb-checkbox-mixed-row">
                <SfCheckbox
                  v-model="selectAllChecked"
                  v-model:indeterminate="selectAllIndeterminate"
                  label="批量清单半选态（点击清除 indeterminate）"
                  :disabled="isDisabled"
                  :data-wb-checkbox-mixed="styleId"
                />
                <SfButton
                  variant="quiet"
                  size="small"
                  :disabled="isDisabled"
                  @click="selectAllChecked = false; selectAllIndeterminate = true"
                >
                  恢复半选
                </SfButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Module 3: Feedback & Navigation -->
        <div class="wb-stage__group" data-wb-module="feedback-nav">
          <h4 class="wb-stage__group-title">三、反馈与导航（SfProgress / Reka SfTabs / Reka SfDialog）</h4>

          <div class="wb-progress-stack">
            <SfProgress
              :label="isLongZh ? '今日学习目标完成进度（独立锁定进度色，不受业务强调色污染）' : '今日完成进度（SfProgress 确定态）'"
              :value="effectiveProgress"
              :max="100"
              :data-wb-progress-det="styleId"
            />
            <SfProgress
              label="云端同步状态（SfProgress 不确定态）"
              :data-wb-progress-indet="styleId"
            />
            <div class="wb-btn-row">
              <SfButton variant="secondary" size="small" :disabled="isDisabled" @click="progressValue = Math.max(0, progressValue - 15)">
                -15%
              </SfButton>
              <SfButton variant="secondary" size="small" :disabled="isDisabled" @click="progressValue = Math.min(100, progressValue + 15)">
                +15%
              </SfButton>
            </div>
          </div>

          <SfTabs
            v-model="activeTab"
            label="学习视图切换"
            :items="tabItems"
            :data-wb-tabs="styleId"
          >
            <template #focus>
              <p v-if="isEmpty" class="wb-status-line">暂无进行中的专注条目（empty 空态）。</p>
              <p v-else>
                当前位于「专注」面板（Reka UI TabsRoot 自动激活）：支持键盘 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> / <code>End</code> 并自动跳过禁用项「已锁定」。
              </p>
            </template>
            <template #review>
              <p>复盘面板：已选节奏 <strong>{{ rhythm || '未选择' }}</strong>，截止日期 <strong>{{ dueDate || '未设置' }}</strong>。</p>
            </template>
            <template #archive>
              <p>归档面板：全量 10 件核心模具共享同一套零分支源码。</p>
            </template>
          </SfTabs>

          <div class="wb-btn-row">
            <SfButton
              variant="primary"
              size="medium"
              :disabled="isDisabled"
              :data-wb-open-dialog="styleId"
              @click="lastEvent = '弹窗已打开'; dialogOpen = true"
            >
              打开 Reka UI 弹窗
            </SfButton>
            <SfButton
              variant="secondary"
              size="medium"
              :disabled="isDisabled"
              :data-wb-open-simple-dialog="styleId"
              @click="simpleDialogOpen = true"
            >
              无描述弹窗
            </SfButton>
          </div>
          <label class="wb-check-row">
            <input v-model="closeOnBackdrop" type="checkbox" :data-wb-backdrop-toggle="styleId" />
            允许点击遮罩关闭（closeOnBackdrop={{ closeOnBackdrop }}）
          </label>

          <SfDialog
            v-model:open="dialogOpen"
            :title="dialogTitle"
            :description="dialogDescription"
            :close-on-backdrop="closeOnBackdrop"
            @close="handleDialogClosed"
          >
            <div style="display: grid; gap: 10px;">
              <SfInput
                v-model="dialogNote"
                label="本次专注备注（弹窗内嵌套 SfInput 验证）"
                placeholder="输入专注目标"
              />
              <p class="wb-status-line">
                当前样式上下文：<strong>{{ styleId }}</strong>
                <template v-if="accent"> · 业务强调色 <strong>{{ accent }}</strong></template>
                · 遮罩关闭：<strong>{{ closeOnBackdrop ? '开启' : '禁止' }}</strong>
              </p>
            </div>
            <template #footer>
              <SfButton variant="secondary" @click="dialogOpen = false">取消</SfButton>
              <SfButton variant="quiet" disabled>禁用控件</SfButton>
              <SfButton variant="primary" @click="handleSaveDialog">保存确认</SfButton>
            </template>
          </SfDialog>

          <SfDialog v-model:open="simpleDialogOpen" title="精简提示弹窗" :close-on-backdrop="true">
            <p>该弹窗未传 description，用于验证 ARIA 不会产生悬空的 aria-describedby 引用。</p>
            <template #footer>
              <SfButton variant="primary" @click="simpleDialogOpen = false">知道了</SfButton>
            </template>
          </SfDialog>
        </div>

        <!-- Module 4: Core Block (SfTimerDisplay) & Handheld Extension (NightMilestone) -->
        <div class="wb-stage__group" data-wb-module="blocks-extensions">
          <h4 class="wb-stage__group-title">
            四、通用展示块{{ isHandheld ? '与掌机专属扩展（SfTimerDisplay + NightMilestone）' : '（SfTimerDisplay · core/blocks）' }}
          </h4>

          <SfTimerDisplay
            :remaining-seconds="timerDisplaySeconds"
            :running="demoTimer.running.value"
            :disabled="isDisabled"
            :label="isLongZh ? '专注倒计时展示块（独立锁定计时数字色，外部演示时钟驱动）' : '专注时间'"
            start-label="开始专注"
            :data-wb-timer="styleId"
            @start="handleTimerStart"
            @pause="handleTimerPause"
            @reset="handleTimerReset(1500)"
          >
            <template #caption>
              <span v-if="isEmpty">倒计时已归零（empty 空态展示）</span>
              <span v-else>组件本身零 setInterval / 零存储；此处由 workbench/fixtures 演示驱动</span>
            </template>
          </SfTimerDisplay>

          <div class="wb-btn-row">
            <SfButton
              variant="secondary"
              size="small"
              :disabled="isDisabled"
              :data-wb-timer-5s="styleId"
              @click="handleTimerReset(5)"
            >
              5 秒验收样例
            </SfButton>
            <SfButton
              variant="quiet"
              size="small"
              :disabled="isDisabled"
              @click="handleTimerReset(1500)"
            >
              恢复 25:00
            </SfButton>
          </div>

          <NightMilestone
            v-if="isHandheld"
            :title="isLongZh ? '夜读掌机专属里程碑徽章条（NightMilestone · 纯展示无业务状态超长文案压测）' : '夜读第 3 节完成 · 屏内里程碑徽章'"
            description="位于 styles/night-handheld/v2/extensions/NightMilestone，100% 消费 --sf-* / --sf-shell-* 令牌。"
            :data-wb-milestone="styleId"
          />
        </div>
      </div>
    </component>

    <p v-if="isHandheld" class="wb-stage__ext-note" data-wb-handheld-ext-note>
      <strong>专属硬件扩展（2 件）：</strong>外层钴蓝机身由 <code>NightHandheldFrame</code>（{{ styleVersion || '2.0.0' }} {{ styleStatus }}）提供，屏内里程碑条由 <code>NightMilestone</code>（{{ styleVersion || '2.0.0' }} {{ styleStatus }}）提供；其余 10 件 <code>core/components</code> 与 <code>core/blocks</code> 与另外两套风格共享同一份零分支源码。
    </p>
  </div>
</template>
