<script setup lang="ts">
import { computed, ref } from 'vue'
import { SfButton, SfDialog, SfPanel } from '../../core/index.ts'
import NightHandheldFrame from '../../styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.vue'

export type WorkbenchStyleId = 'pixel-art' | 'night-handheld' | 'soft-aura'
export type WorkbenchUiState = 'normal' | 'disabled' | 'loading' | 'long-zh' | 'reduced-motion'

export interface StyleStageProps {
  styleId: WorkbenchStyleId
  styleName: string
  styleStatus: string
  themeClass: string
  genreHint: string
  accent: string | null
  uiState: WorkbenchUiState
}

const props = defineProps<StyleStageProps>()

const clickCount = ref(0)
const dialogOpen = ref(false)
const simpleDialogOpen = ref(false)
const closeOnBackdrop = ref(true)
const dialogNote = ref('完成今日第 2 轮阅读与复盘笔记')
const lastDialogEvent = ref('尚未触发弹窗交互')

const isDisabled = computed(() => props.uiState === 'disabled')
const isLoading = computed(() => props.uiState === 'loading')
const isLongZh = computed(() => props.uiState === 'long-zh')
const isReducedMotion = computed(() => props.uiState === 'reduced-motion')
const isHandheld = computed(() => props.styleId === 'night-handheld')
const isDraft = computed(() => props.styleStatus === 'Draft')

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
    ? '超长中文标题压测：同一套无皮肤 SfPanel 模具在三流派皮肤下的换行与对齐表现验证'
    : '今日学习面板（SfPanel）'
)

const panelBody = computed(() =>
  isLongZh.value
    ? '这段用于压测超长中文在桌面宽屏与移动 390px 窄屏下的折行、行高、留白与零横向溢出表现：同一份 SfButton、SfPanel、SfDialog Vue 源码无需任何风格条件判断，即可同时驱动复古田园像素破口、钴蓝实体掌机 3D 键帽与现代柔光磨砂胶囊三种迥异流派。'
    : '本面板由 core/components/SfPanel 渲染，零风格条件分支；表面材质、标题装饰、阴影深度与交互曲线全部由当前风格的 tokens.json 与 skin.css 注入。'
)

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

function handleButtonClick(label: string) {
  clickCount.value += 1
  lastDialogEvent.value = `点击了「${label}」（累计 ${clickCount.value} 次）`
}

function handleSaveDialog() {
  lastDialogEvent.value = `已保存表单内容：「${dialogNote.value || '（空）'}」`
  dialogOpen.value = false
}

function handleDialogClosed() {
  if (!lastDialogEvent.value.startsWith('已保存')) {
    lastDialogEvent.value = '弹窗已关闭，焦点应已自动返回触发按钮'
  }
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
            {{ styleStatus }}<template v-if="isDraft"> · 对照皮肤</template>
          </span>
        </div>
        <p class="wb-stage__genre">{{ genreHint }}</p>
      </div>
      <span class="wb-stage__tag">
        .{{ themeClass.split(' ').join('.') }}
        <template v-if="accent"> · accent={{ accent }}</template>
      </span>
    </div>

    <!-- night-handheld uses its real V2 NightHandheldFrame hardware extension shell -->
    <component
      :is="isHandheld ? NightHandheldFrame : 'div'"
      :label="isHandheld ? '夜读掌机实时交互演示机身' : undefined"
      :class="isHandheld ? undefined : 'wb-stage__inner'"
    >
      <div class="wb-stage__inner">
        <!-- 1. SfButton full variants & sizes -->
        <div class="wb-stage__group">
          <h4 class="wb-stage__group-title">1. SfButton（Native · 变体 / 尺寸 / 命中区 ≥ 44px）</h4>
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
            <SfButton
              variant="primary"
              size="small"
              :disabled="isDisabled"
              :loading="isLoading"
              @click="handleButtonClick('Small')"
            >
              紧凑 Small
            </SfButton>
            <SfButton
              variant="primary"
              size="medium"
              :disabled="isDisabled"
              :loading="isLoading"
              @click="handleButtonClick('Medium')"
            >
              标准 Medium
            </SfButton>
            <SfButton
              variant="primary"
              size="large"
              :disabled="isDisabled"
              :loading="isLoading"
              @click="handleButtonClick('Large')"
            >
              强调 Large
            </SfButton>
          </div>

          <!-- Protected semantic colors strip -->
          <div class="wb-guard-strip" aria-label="受保护语义色校验条">
            <span>计数：<strong>{{ clickCount }}</strong></span>
            <span class="wb-guard-chip">
              <i class="wb-swatch" style="background: var(--sf-color-accent)" />
              accent
            </span>
            <span class="wb-guard-chip">
              <i class="wb-swatch" style="background: var(--sf-color-focus)" />
              focus
            </span>
            <span class="wb-guard-chip">
              <i class="wb-swatch" style="background: var(--sf-color-timer)" />
              timer
            </span>
            <span class="wb-guard-chip">
              <i class="wb-swatch" style="background: var(--sf-color-progress)" />
              progress
            </span>
          </div>
        </div>

        <!-- 2. SfPanel slot composition -->
        <div class="wb-stage__group">
          <h4 class="wb-stage__group-title">2. SfPanel（Native · title / #actions / #footer）</h4>
          <SfPanel :title="panelTitle">
            <template #actions>
              <SfButton
                variant="secondary"
                size="small"
                :disabled="isDisabled"
                @click="handleButtonClick('面板操作')"
              >
                筛选
              </SfButton>
            </template>

            <p>{{ panelBody }}</p>

            <template #footer>
              <span class="wb-status-line">{{ lastDialogEvent }}</span>
              <SfButton
                variant="quiet"
                size="small"
                :disabled="isDisabled"
                @click="clickCount = 0; lastDialogEvent = '已清空计数'"
              >
                清零
              </SfButton>
            </template>
          </SfPanel>
        </div>

        <!-- 3. SfDialog (Reka UI headless wrapper + Portal theme mirroring) -->
        <div class="wb-stage__group">
          <h4 class="wb-stage__group-title">3. SfDialog（Reka UI · Portal 主题穿透 / 焦点陷阱）</h4>
          <div class="wb-btn-row">
            <SfButton
              variant="primary"
              size="medium"
              :disabled="isDisabled"
              :data-wb-open-dialog="styleId"
              @click="lastDialogEvent = '弹窗已打开'; dialogOpen = true"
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
            <input
              v-model="closeOnBackdrop"
              type="checkbox"
              :data-wb-backdrop-toggle="styleId"
            />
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
              <label :for="`wb-note-${styleId}`" style="font-size: var(--sf-font-size-sm); font-weight: var(--sf-font-weight-strong);">
                本次专注备注（弹窗内表单联动验证）
              </label>
              <input
                :id="`wb-note-${styleId}`"
                v-model="dialogNote"
                class="wb-inline-input"
                type="text"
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

          <SfDialog
            v-model:open="simpleDialogOpen"
            title="精简提示弹窗"
            :close-on-backdrop="true"
          >
            <p>该弹窗未传 description，用于验证 ARIA 不会产生悬空的 aria-describedby 引用。</p>
            <template #footer>
              <SfButton variant="primary" @click="simpleDialogOpen = false">知道了</SfButton>
            </template>
          </SfDialog>
        </div>
      </div>
    </component>

    <p v-if="isHandheld" class="wb-stage__ext-note" data-wb-handheld-ext-note>
      <strong>专属硬件扩展外壳：</strong>外层钴蓝掌机机身由 <code>styles/night-handheld/v2/extensions/NightHandheldFrame</code>（Implemented）提供；屏内 <code>SfButton</code> / <code>SfPanel</code> / <code>SfDialog</code> 与另外两套风格共享同一份零分支 <code>core/components/</code> 源码。
    </p>
  </div>
</template>
