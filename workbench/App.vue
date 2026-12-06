<script setup lang="ts">
import { computed, ref } from 'vue'
import registry from '../v2/registry.json'
import tokenSchema from '../core/contracts/token-schema.json'
import pixelArtTokens from '../styles/pixel-art/v2/tokens.json'
import nightHandheldTokens from '../styles/night-handheld/v2/tokens.json'
import StyleStage, { type WorkbenchUiState } from './panels/StyleStage.vue'
import SnippetPanel from './panels/SnippetPanel.vue'
import TokenInspector, { type TokenDocument } from './panels/TokenInspector.vue'

type StyleMode = 'pixel-art' | 'night-handheld' | 'side-by-side'
type ViewportMode = 'auto' | 'desktop' | 'tablet' | 'mobile'

const styleMode = ref<StyleMode>('side-by-side')
const pixelAccent = ref<'meadow' | 'tomato'>('meadow')
const uiState = ref<WorkbenchUiState>('normal')
const viewport = ref<ViewportMode>('auto')
const tokenInspectStyle = ref<'pixel-art' | 'night-handheld'>('pixel-art')

const requiredL1Keys = Object.keys(tokenSchema.requiredL1)

const styleMap = {
  'pixel-art': {
    id: 'pixel-art' as const,
    meta: registry.styles.find(s => s.id === 'pixel-art')!,
    tokens: pixelArtTokens as TokenDocument
  },
  'night-handheld': {
    id: 'night-handheld' as const,
    meta: registry.styles.find(s => s.id === 'night-handheld')!,
    tokens: nightHandheldTokens as TokenDocument
  }
}

const activePrimaryStyleId = computed<'pixel-art' | 'night-handheld'>(() => {
  if (styleMode.value === 'night-handheld') return 'night-handheld'
  if (styleMode.value === 'pixel-art') return 'pixel-art'
  return tokenInspectStyle.value
})

const effectivePixelAccent = computed<string | null>(() =>
  pixelAccent.value === 'tomato' ? 'tomato' : null
)

const activeSnippetAccent = computed<string | null>(() =>
  activePrimaryStyleId.value === 'pixel-art' ? effectivePixelAccent.value : null
)

const viewportClass = computed(() => `wb-viewport-frame--${viewport.value}`)

function selectStyleMode(mode: StyleMode) {
  styleMode.value = mode
  if (mode === 'pixel-art' || mode === 'night-handheld') {
    tokenInspectStyle.value = mode
  }
}
</script>

<template>
  <div class="wb-shell">
    <!-- Top Global Console -->
    <header class="wb-header">
      <div class="wb-header__top">
        <div>
          <h1 class="wb-header__title">Frontend Style Factory V2 · 多风格组件检阅台</h1>
          <p class="wb-header__subtitle">
            Stage 2 双风格冒烟验证：同一套 SfButton / SfPanel / SfDialog 模具，零条件分支切换田园像素与夜读掌机皮肤
          </p>
        </div>
        <div class="wb-badge-row">
          <span class="wb-badge">Factory {{ registry.factoryVersion }}</span>
          <span class="wb-badge">Schema v{{ registry.schemaVersion }}</span>
          <span class="wb-badge wb-badge--warn">当前最高状态：Implemented（未晋升 Verified / Stable）</span>
        </div>
      </div>

      <div class="wb-toolbar" role="region" aria-label="检阅台全局控制台">
        <!-- Style Switcher -->
        <div class="wb-control">
          <span class="wb-control__label">风格预览模式</span>
          <div class="wb-seg" role="group" aria-label="风格模式">
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="pixel-art"
              :aria-pressed="styleMode === 'pixel-art'"
              @click="selectStyleMode('pixel-art')"
            >
              pixel-art（田园像素）
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="night-handheld"
              :aria-pressed="styleMode === 'night-handheld'"
              @click="selectStyleMode('night-handheld')"
            >
              night-handheld（夜读掌机）
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="side-by-side"
              :aria-pressed="styleMode === 'side-by-side'"
              @click="selectStyleMode('side-by-side')"
            >
              双风格并排对照
            </button>
          </div>
        </div>

        <!-- Business Accent Switcher -->
        <div class="wb-control">
          <label class="wb-control__label" for="wb-accent-select">业务强调色（按风格动态生效）</label>
          <select
            v-if="styleMode !== 'night-handheld'"
            id="wb-accent-select"
            v-model="pixelAccent"
            class="wb-select"
            data-wb-accent-select
          >
            <option value="meadow">pixel-art: meadow（默认田园绿）</option>
            <option value="tomato">pixel-art: tomato（番茄主题强调）</option>
          </select>
          <select
            v-else
            id="wb-accent-select"
            class="wb-select"
            disabled
            aria-label="夜读掌机强调色"
          >
            <option>night-handheld: 钴蓝（默认）</option>
          </select>
        </div>

        <!-- Global UI State -->
        <div class="wb-control">
          <label class="wb-control__label" for="wb-state-select">全局状态矩阵</label>
          <select id="wb-state-select" v-model="uiState" class="wb-select" data-wb-state-select>
            <option value="normal">normal（常规态）</option>
            <option value="disabled">disabled（禁用态）</option>
            <option value="loading">loading（加载态）</option>
            <option value="long-zh">long-zh（超长中文压测）</option>
            <option value="reduced-motion">reduced-motion（减弱动效预览）</option>
          </select>
        </div>

        <!-- Viewport Switcher -->
        <div class="wb-control">
          <span class="wb-control__label">视口宽度自查</span>
          <div class="wb-seg" role="group" aria-label="视口宽度">
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-viewport="auto"
              :aria-pressed="viewport === 'auto'"
              @click="viewport = 'auto'"
            >
              Auto
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-viewport="desktop"
              :aria-pressed="viewport === 'desktop'"
              @click="viewport = 'desktop'"
            >
              Desktop 1280px
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-viewport="tablet"
              :aria-pressed="viewport === 'tablet'"
              @click="viewport = 'tablet'"
            >
              Tablet 768px
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-viewport="mobile"
              :aria-pressed="viewport === 'mobile'"
              @click="viewport = 'mobile'"
            >
              Mobile 390px
            </button>
          </div>
        </div>
      </div>

      <p class="wb-note">
        视口提示：桌面缩窗（1280 / 768 / 390）仅作布局自查，真机触控手感与字体清晰度请使用手机浏览器直接打开本离线单文件 HTML 进行人工验收。
      </p>
    </header>

    <!-- Panel 1: Interactive Multi-Style Sandbox -->
    <section class="wb-section" aria-labelledby="wb-sandbox-heading">
      <div class="wb-section__head">
        <h2 id="wb-sandbox-heading" class="wb-section__title">一、双风格交互沙盒（同一份 Vue 模具源码零分支换肤）</h2>
        <span class="wb-section__meta">
          当前模式：{{ styleMode }} · 状态：{{ uiState }} · 视口：{{ viewport }}
        </span>
      </div>

      <div class="wb-viewport-host">
        <div class="wb-viewport-frame" :class="viewportClass">
          <div
            class="wb-stages-grid"
            :class="{ 'wb-stages-grid--side': styleMode === 'side-by-side' }"
          >
            <StyleStage
              v-if="styleMode === 'pixel-art' || styleMode === 'side-by-side'"
              style-id="pixel-art"
              :style-name="styleMap['pixel-art'].meta.name"
              :theme-class="styleMap['pixel-art'].meta.themeClass"
              :accent="effectivePixelAccent"
              :ui-state="uiState"
            />
            <StyleStage
              v-if="styleMode === 'night-handheld' || styleMode === 'side-by-side'"
              style-id="night-handheld"
              :style-name="styleMap['night-handheld'].meta.name"
              :theme-class="styleMap['night-handheld'].meta.themeClass"
              :accent="null"
              :ui-state="uiState"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Panel 2: Asset & Lifecycle Registry -->
    <section class="wb-section" aria-labelledby="wb-assets-heading">
      <div class="wb-section__head">
        <h2 id="wb-assets-heading" class="wb-section__title">二、V2 资产与生命周期清单（源自 v2/registry.json）</h2>
        <span class="wb-section__meta">
          Core 模具 {{ registry.core.components.length }} 件 · V2 风格包 {{ registry.styles.length }} 套 · productionReady 均为 false
        </span>
      </div>

      <div class="wb-table-wrap">
        <table class="wb-table">
          <thead>
            <tr>
              <th>资产 ID</th>
              <th>类型 / 引擎</th>
              <th>版本</th>
              <th>生命周期</th>
              <th>内部/运行时依赖</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="comp in registry.core.components" :key="comp.id">
              <td class="wb-mono"><strong>{{ comp.id }}</strong></td>
              <td>
                <span class="wb-badge" :class="{ 'wb-badge--reka': comp.engine === 'reka-ui' }">
                  {{ comp.engine === 'reka-ui' ? 'Reka UI 无头封装' : 'Native 原生语义' }}
                </span>
              </td>
              <td class="wb-mono">{{ comp.version }}</td>
              <td><span class="wb-badge wb-badge--warn">{{ comp.status }}</span></td>
              <td class="wb-mono">
                <template v-if="comp.internalDeps.length">internal: {{ comp.internalDeps.join(', ') }}</template>
                <template v-if="Object.keys(comp.npmDeps).length">
                  {{ comp.internalDeps.length ? ' · ' : '' }}npm: {{ Object.entries(comp.npmDeps).map(([k, v]) => `${k}@${v}`).join(', ') }}
                </template>
                <template v-if="!comp.internalDeps.length && !Object.keys(comp.npmDeps).length">零额外依赖</template>
              </td>
            </tr>
            <tr v-for="style in registry.styles" :key="style.id">
              <td class="wb-mono"><strong>style:{{ style.id }}</strong>（{{ style.name }}）</td>
              <td><span class="wb-badge">V2 风格包</span></td>
              <td class="wb-mono">{{ style.version }}</td>
              <td>
                <span class="wb-badge wb-badge--warn">
                  {{ style.status }} · productionReady={{ style.productionReady }}
                </span>
              </td>
              <td class="wb-mono">
                {{ style.files.length }} 样式文件 · businessThemes: {{ style.businessThemes.length ? style.businessThemes.join(', ') : '默认' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Panel 3: Consumer Snippets & sync-consumer CLI -->
    <section class="wb-section" aria-labelledby="wb-snippet-heading">
      <div class="wb-section__head">
        <h2 id="wb-snippet-heading" class="wb-section__title">三、业务消费代码片段与 sync-consumer 同步命令</h2>
        <div v-if="styleMode === 'side-by-side'" class="wb-seg" role="group" aria-label="代码与 Token 检视风格">
          <button
            type="button"
            class="wb-seg__btn"
            :aria-pressed="tokenInspectStyle === 'pixel-art'"
            @click="tokenInspectStyle = 'pixel-art'"
          >
            查看 pixel-art
          </button>
          <button
            type="button"
            class="wb-seg__btn"
            :aria-pressed="tokenInspectStyle === 'night-handheld'"
            @click="tokenInspectStyle = 'night-handheld'"
          >
            查看 night-handheld
          </button>
        </div>
      </div>

      <SnippetPanel
        :style-id="activePrimaryStyleId"
        :theme-class="styleMap[activePrimaryStyleId].meta.themeClass"
        :accent="activeSnippetAccent"
      />
    </section>

    <!-- Panel 4: 3-Layer Token Inspector -->
    <section class="wb-section" aria-labelledby="wb-tokens-heading">
      <div class="wb-section__head">
        <h2 id="wb-tokens-heading" class="wb-section__title">
          四、三层 Token 检视器（{{ styleMap[activePrimaryStyleId].meta.name }}）
        </h2>
        <span class="wb-section__meta">
          统一 --sf-* 命名空间 · 75 项 L1 语义契约全覆盖
        </span>
      </div>

      <TokenInspector
        :token-doc="styleMap[activePrimaryStyleId].tokens"
        :required-l1-keys="requiredL1Keys"
        :accent="activeSnippetAccent"
      />
    </section>
  </div>
</template>
