<script setup lang="ts">
import { computed, ref } from 'vue'
import registry from '../v2/registry.json'
import tokenSchema from '../core/contracts/token-schema.json'
import pixelArtTokens from '../styles/pixel-art/v2/tokens.json'
import nightHandheldTokens from '../styles/night-handheld/v2/tokens.json'
import softAuraTokens from '../styles/soft-aura/v2/tokens.json'
import StyleStage, { type WorkbenchStyleId, type WorkbenchUiState } from './panels/StyleStage.vue'
import SnippetPanel from './panels/SnippetPanel.vue'
import TokenInspector, { type TokenDocument } from './panels/TokenInspector.vue'

type StyleMode = 'three-styles' | 'side-by-side' | WorkbenchStyleId
type ViewportMode = 'auto' | 'desktop' | 'tablet' | 'mobile'

const styleMode = ref<StyleMode>('three-styles')
const pixelAccent = ref<'meadow' | 'tomato'>('meadow')
const softAuraAccent = ref<'aura' | 'coral'>('aura')
const uiState = ref<WorkbenchUiState>('normal')
const viewport = ref<ViewportMode>('auto')
const tokenInspectStyle = ref<WorkbenchStyleId>('pixel-art')

const requiredL1Keys = Object.keys(tokenSchema.requiredL1)

const styleMap: Record<
  WorkbenchStyleId,
  {
    id: WorkbenchStyleId
    meta: (typeof registry.styles)[number]
    tokens: TokenDocument
    genreHint: string
  }
> = {
  'pixel-art': {
    id: 'pixel-art',
    meta: registry.styles.find(s => s.id === 'pixel-art')!,
    tokens: pixelArtTokens as TokenDocument,
    genreHint: '① 复古手账纸贴片 · 4px 方形像素破口 + steps(2) 扁平硬影'
  },
  'night-handheld': {
    id: 'night-handheld',
    meta: registry.styles.find(s => s.id === 'night-handheld')!,
    tokens: nightHandheldTokens as TokenDocument,
    genreHint: '② 钴蓝实体掌机外壳（NightHandheldFrame）+ 3D 键帽厚度 + 12px 液晶屏框'
  },
  'soft-aura': {
    id: 'soft-aura',
    meta: registry.styles.find(s => s.id === 'soft-aura')!,
    tokens: softAuraTokens as TokenDocument,
    genreHint: '③ 现代柔光大圆角胶囊（999px / 24px）+ 弥散光影 + 毛玻璃 + 弹性缓动'
  }
}

const allExtensions = computed(() =>
  registry.styles.flatMap(style =>
    (style.extensions || []).map(ext => ({
      ...ext,
      ownerStyleId: style.id
    }))
  )
)

const activePrimaryStyleId = computed<WorkbenchStyleId>(() => {
  if (styleMode.value === 'pixel-art' || styleMode.value === 'night-handheld' || styleMode.value === 'soft-aura') {
    return styleMode.value
  }
  return tokenInspectStyle.value
})

const effectivePixelAccent = computed<string | null>(() =>
  pixelAccent.value === 'tomato' ? 'tomato' : null
)

const effectiveSoftAuraAccent = computed<string | null>(() =>
  softAuraAccent.value === 'coral' ? 'coral' : null
)

const activeSnippetAccent = computed<string | null>(() => {
  if (activePrimaryStyleId.value === 'pixel-art') return effectivePixelAccent.value
  if (activePrimaryStyleId.value === 'soft-aura') return effectiveSoftAuraAccent.value
  return null
})

const viewportClass = computed(() => `wb-viewport-frame--${viewport.value}`)

const stageGridClass = computed(() => ({
  'wb-stages-grid--three': styleMode.value === 'three-styles',
  'wb-stages-grid--side': styleMode.value === 'side-by-side'
}))

const showPixelStage = computed(
  () => styleMode.value === 'three-styles' || styleMode.value === 'side-by-side' || styleMode.value === 'pixel-art'
)
const showHandheldStage = computed(
  () => styleMode.value === 'three-styles' || styleMode.value === 'side-by-side' || styleMode.value === 'night-handheld'
)
const showSoftAuraStage = computed(
  () => styleMode.value === 'three-styles' || styleMode.value === 'soft-aura'
)

function selectStyleMode(mode: StyleMode) {
  styleMode.value = mode
  if (mode === 'pixel-art' || mode === 'night-handheld' || mode === 'soft-aura') {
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
          <h1 class="wb-header__title">Frontend Style Factory V2 · 三流派跨材质组件检阅台</h1>
          <p class="wb-header__subtitle">
            同一份零风格条件分支的 SfButton / SfPanel / SfDialog 模具源码，通过 L1/L2/L3 Tokens + skin.css + 专属外壳扩展呈现三种迥异设计流派
          </p>
        </div>
        <div class="wb-badge-row">
          <span class="wb-badge">Factory {{ registry.factoryVersion }}</span>
          <span class="wb-badge">Schema v{{ registry.schemaVersion }}</span>
          <span class="wb-badge wb-badge--warn">复古双风格最高 Implemented · soft-aura 为 Draft 压测对照</span>
        </div>
      </div>

      <!-- 3-Genre Architecture Proof Strip -->
      <div class="wb-genre-strip" role="list" aria-label="三套风格流派差异说明">
        <div class="wb-genre-card" role="listitem">
          <div class="wb-genre-card__head">
            <strong>① Meadow · 田园像素</strong>
            <span class="wb-badge wb-badge--warn">Implemented</span>
          </div>
          <p>复古手账纸贴片 · 4px 方形像素破口 + <code>steps(2)</code> 硬影 + <code>tomato</code> 可选强调</p>
        </div>
        <div class="wb-genre-card" role="listitem">
          <div class="wb-genre-card__head">
            <strong>② 夜读掌机 · 实体硬件</strong>
            <span class="wb-badge wb-badge--warn">Implemented</span>
          </div>
          <p>钴蓝不对称掌机真壳（<code>NightHandheldFrame</code>）+ 3D 实体键帽厚度 + 12px 液晶屏框</p>
        </div>
        <div class="wb-genre-card wb-genre-card--draft" role="listitem">
          <div class="wb-genre-card__head">
            <strong>③ Soft Aura · 现代柔光</strong>
            <span class="wb-badge wb-badge--draft">Draft · 压测对照</span>
          </div>
          <p>大圆角胶囊（999px / 24px）+ 弥散光影 + <code>blur(10px)</code> 毛玻璃 + <code>cubic-bezier</code> 弹性缓动</p>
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
              data-wb-mode="three-styles"
              :aria-pressed="styleMode === 'three-styles'"
              @click="selectStyleMode('three-styles')"
            >
              三流派并排对照（默认）
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="side-by-side"
              :aria-pressed="styleMode === 'side-by-side'"
              @click="selectStyleMode('side-by-side')"
            >
              双复古对照
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="pixel-art"
              :aria-pressed="styleMode === 'pixel-art'"
              @click="selectStyleMode('pixel-art')"
            >
              田园像素
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="night-handheld"
              :aria-pressed="styleMode === 'night-handheld'"
              @click="selectStyleMode('night-handheld')"
            >
              夜读掌机
            </button>
            <button
              type="button"
              class="wb-seg__btn"
              data-wb-mode="soft-aura"
              :aria-pressed="styleMode === 'soft-aura'"
              @click="selectStyleMode('soft-aura')"
            >
              现代柔光 (Draft)
            </button>
          </div>
        </div>

        <!-- Business Accent Switchers -->
        <div v-if="showPixelStage" class="wb-control">
          <label class="wb-control__label" for="wb-pixel-accent-select">pixel-art 业务强调</label>
          <select
            id="wb-pixel-accent-select"
            v-model="pixelAccent"
            class="wb-select"
            data-wb-accent-select
          >
            <option value="meadow">meadow（默认田园绿）</option>
            <option value="tomato">tomato（番茄主题强调）</option>
          </select>
        </div>

        <div v-if="showSoftAuraStage" class="wb-control">
          <label class="wb-control__label" for="wb-aura-accent-select">soft-aura 业务强调</label>
          <select
            id="wb-aura-accent-select"
            v-model="softAuraAccent"
            class="wb-select"
            data-wb-aura-accent-select
          >
            <option value="aura">aura（默认蔚蓝靛紫）</option>
            <option value="coral">coral（珊瑚橙强调）</option>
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
        视口提示：桌面缩窗（1280 / 768 / 390）仅作布局自查；真机触控手感与字体清晰度请使用手机浏览器直接打开本离线单文件 HTML 进行人工验收。<code>soft-aura</code> 明确标记为 <strong>Draft</strong> 跨流派对照皮肤（<code>directionConfirmed: false</code>、<code>productionReady: false</code>）。
      </p>
    </header>

    <!-- Panel 1: Interactive Multi-Style Sandbox -->
    <section class="wb-section" aria-labelledby="wb-sandbox-heading">
      <div class="wb-section__head">
        <h2 id="wb-sandbox-heading" class="wb-section__title">一、三流派交互沙盒（同一份 core Vue 模具零条件分支换肤）</h2>
        <span class="wb-section__meta">
          当前模式：{{ styleMode }} · 状态：{{ uiState }} · 视口：{{ viewport }}
        </span>
      </div>

      <div class="wb-viewport-host">
        <div class="wb-viewport-frame" :class="viewportClass">
          <div class="wb-stages-grid" :class="stageGridClass">
            <StyleStage
              v-if="showPixelStage"
              style-id="pixel-art"
              :style-name="styleMap['pixel-art'].meta.name"
              :style-status="styleMap['pixel-art'].meta.status"
              :theme-class="styleMap['pixel-art'].meta.themeClass"
              :genre-hint="styleMap['pixel-art'].genreHint"
              :accent="effectivePixelAccent"
              :ui-state="uiState"
            />
            <StyleStage
              v-if="showHandheldStage"
              style-id="night-handheld"
              :style-name="styleMap['night-handheld'].meta.name"
              :style-status="styleMap['night-handheld'].meta.status"
              :theme-class="styleMap['night-handheld'].meta.themeClass"
              :genre-hint="styleMap['night-handheld'].genreHint"
              :accent="null"
              :ui-state="uiState"
            />
            <StyleStage
              v-if="showSoftAuraStage"
              style-id="soft-aura"
              :style-name="styleMap['soft-aura'].meta.name"
              :style-status="styleMap['soft-aura'].meta.status"
              :theme-class="styleMap['soft-aura'].meta.themeClass"
              :genre-hint="styleMap['soft-aura'].genreHint"
              :accent="effectiveSoftAuraAccent"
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
          Core 模具 {{ registry.core.components.length }} 件 · 专属扩展 {{ allExtensions.length }} 件 · V2 风格包 {{ registry.styles.length }} 套 · productionReady 均为 false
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
              <th>内部/运行时依赖与说明</th>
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
            <tr v-for="ext in allExtensions" :key="`${ext.ownerStyleId}:${ext.id}`">
              <td class="wb-mono"><strong>ext:{{ ext.id }}</strong>（{{ ext.ownerStyleId }}）</td>
              <td><span class="wb-badge wb-badge--ext">风格专属外壳扩展</span></td>
              <td class="wb-mono">{{ ext.version }}</td>
              <td><span class="wb-badge wb-badge--warn">{{ ext.status }}</span></td>
              <td class="wb-mono">归属 {{ ext.ownerStyleId }} · {{ ext.files.length }} 同步文件</td>
            </tr>
            <tr v-for="style in registry.styles" :key="style.id">
              <td class="wb-mono"><strong>style:{{ style.id }}</strong>（{{ style.name }}）</td>
              <td><span class="wb-badge">V2 风格包</span></td>
              <td class="wb-mono">{{ style.version }}</td>
              <td>
                <span
                  class="wb-badge"
                  :class="style.status === 'Draft' ? 'wb-badge--draft' : 'wb-badge--warn'"
                >
                  {{ style.status }} · directionConfirmed={{ style.directionConfirmed }} · productionReady={{ style.productionReady }}
                </span>
              </td>
              <td class="wb-mono">
                {{ style.files.length }} 样式文件 · extensions: {{ style.extensions.length }} · businessThemes: {{ style.businessThemes.length ? style.businessThemes.join(', ') : '默认' }}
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
        <div
          v-if="styleMode === 'three-styles' || styleMode === 'side-by-side'"
          class="wb-seg"
          role="group"
          aria-label="代码与 Token 检视风格"
        >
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
          <button
            type="button"
            class="wb-seg__btn"
            :aria-pressed="tokenInspectStyle === 'soft-aura'"
            @click="tokenInspectStyle = 'soft-aura'"
          >
            查看 soft-aura (Draft)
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
