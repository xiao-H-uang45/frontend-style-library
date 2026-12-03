<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import candidates from './candidates.json'
import references from '../../references/pixel-art/index.json'
import projects from '../../references/pixel-art/projects.json'
import TimerPreview from './TimerPreview.vue'
import PixelScene from './PixelScene.vue'
import TomatoStudy from './TomatoStudy.vue'
import ComponentWorkbench from './ComponentWorkbench.vue'
import submittedPreferences from '../../references/pixel-art/user-feedback/2026-12-03-style-preferences.json'
import { createPreferenceRecord, preferenceKey, restorePreferences } from './preferences.mjs'
import village from '../../references/pixel-art/images/ninja-village.png?inline'
import characters from '../../references/pixel-art/images/ninja-characters.png?inline'
import resources from '../../references/pixel-art/images/ninja-resources.png?inline'
import skills from '../../references/pixel-art/images/ninja-items.png?inline'
import desert from '../../references/pixel-art/images/ninja-desert.png?inline'
import interfacePoster from '../../references/pixel-art/images/ninja-interface-poster.png?inline'

const initialView = document.querySelector('meta[name="style-factory-view"]')?.getAttribute('content')
const tab = ref(initialView === 'tomato' || initialView === 'components' ? initialView : 'styles')
const query = ref('')
const sourceFilter = ref('全部')
const filters = ['全部', 'GitHub', 'itch.io', 'Kenney', 'Lospec', 'Behance', 'Dribbble', '商业产品', '受限来源']
let initialRatings = { ...submittedPreferences.ratings }
try { initialRatings = { ...initialRatings, ...restorePreferences(window.localStorage) } } catch { /* Sandboxed file previews may disable storage. */ }
const ratings = ref<Record<string, string>>(initialRatings)
const favorite = ref(submittedPreferences.favorite)
const notes = ref(submittedPreferences.notes)
const notice = ref('')
const selected = ref(candidates[0])
const modal = ref<HTMLDialogElement | null>(null)
const openPreview = async (candidate: typeof candidates[number]) => { selected.value = candidate; await nextTick(); modal.value?.showModal() }
function rate(id: string, value: string) {
  ratings.value = { ...ratings.value, [id]: value }
  try { localStorage.setItem(preferenceKey, JSON.stringify(ratings.value)); notice.value = '喜好已保存在当前浏览器；请导出后提交确认。' } catch { notice.value = '浏览器保存不可用，请导出你的选择。' }
}
function download() {
  const data = createPreferenceRecord(ratings.value, favorite.value, notes.value)
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a'); link.href = url; link.download = 'style-preferences.json'; link.click(); URL.revokeObjectURL(url)
  notice.value = '偏好文件已导出。也可以直接在对话中告诉我方案字母。'
}
const filteredRefs = computed(() => references.filter(r => (sourceFilter.value === '全部' || (sourceFilter.value === '受限来源' ? r.evidence === 'blocked' : r.platform === sourceFilter.value)) && `${r.name} ${r.type} ${r.style} ${r.author}`.toLowerCase().includes(query.value.toLowerCase())))
const evidenceLabel = (e: string) => ({ source: '源码 / 许可已核查', public: '公开资料已确认', blocked: '访问受限 · 待核查' }[e] || e)
const images: Record<string, string> = {
  'VIS-01': village, 'VIS-02': characters, 'VIS-03': resources,
  'VIS-04': skills, 'VIS-05': desert, 'VIS-06': interfacePoster
}
const failedImages = ref<Record<string, boolean>>({})
const stages = [
  ['01', '设计资源采集', '首轮索引已建立；部分原图待取得', 'partial'],
  ['02', '组件与素材调研', '7 个源码候选；第三方组件尚未实跑', 'partial'],
  ['03', '审美方向确认', '用户已明确确认：按这版继续', 'confirmed'],
  ['04', 'Design System', '规范、Tokens 和主视觉已获用户确认', 'confirmed'],
  ['05–06', '组件与素材工程化', '9 类组件、授权字体及原创场景已用于业务；全平台检查仍有缺口', 'partial'],
  ['07', '完整番茄钟验证', '自动测试、桌面 / 移动检查及用户验收通过', 'confirmed'],
  ['08', 'Agent Skill 封装', '建设 / 使用规范已有项目内独立调用证据', 'confirmed'],
  ['09–10', '跨项目复用与回流', '两业务页面已获人工验收；日期能力进入候选，发行检查待补', 'active']
]
</script>

<template>
  <a class="skip-link" href="#main">跳到主要内容</a>
  <div class="factory-shell">
    <aside class="sidebar">
      <a href="#" class="brand" @click.prevent="tab = 'styles'"><span class="brand-icon"><i></i></span><span>Style Factory<small>个人前端风格资产库</small></span></a>
      <div class="side-label">WORKSPACE</div>
      <nav aria-label="主导航">
        <button :class="{ active: tab === 'components' }" @click="tab = 'components'"><span>▤</span>组件与规范</button>
        <button :class="{ active: tab === 'tomato' }" @click="tab = 'tomato'"><span>✦</span>番茄田园样板</button>
        <button :class="{ active: tab === 'styles' }" @click="tab = 'styles'"><span>▦</span>风格对比<small>06</small></button>
        <button :class="{ active: tab === 'references' }" @click="tab = 'references'"><span>▧</span>参考资料<small>{{ references.length }}</small></button>
        <button :class="{ active: tab === 'engineering' }" @click="tab = 'engineering'"><span>⌘</span>工程选型</button>
        <button :class="{ active: tab === 'progress' }" @click="tab = 'progress'"><span>◷</span>进度与证据</button>
      </nav>
      <div class="side-rule"></div><div class="side-label">FIRST COLLECTION</div>
      <div class="collection"><span class="collection-square"></span><div>Pixel Art<small>像素复古风 · V1</small></div><span class="draft-tag">Candidate</span></div>
      <div class="side-note"><span class="tiny-sprout">✦</span><strong>两个业务均已验收</strong><p>治愈田园为基础，番茄主题可独立替换。</p><span>当前：可复用候选包</span></div>
      <footer class="side-footer">FRONTEND STYLE LIBRARY <span>v0.4</span></footer>
    </aside>
    <div class="workspace">
      <header class="topbar"><div>我的风格库 <span>/</span> <strong>Pixel Art</strong></div><div class="topbar-status">规范与组件试行 <span class="avatar">L</span></div></header>
      <main id="main">
        <ComponentWorkbench v-if="tab === 'components'"/>
        <TomatoStudy v-else-if="tab === 'tomato'"/>
        <template v-else-if="tab === 'styles'">
          <div class="research-banner"><strong>已确认：A 治愈田园；完整番茄钟已验收</strong><p>下方保留原始候选与偏好记录，无需重新选择。进入“组件与规范”查看可复用资产。</p><a class="hero-link" href="./pomodoro.html" target="_blank" rel="noopener">打开完整番茄钟</a><a class="hero-link" href="./task-manager.html" target="_blank" rel="noopener">查看学习任务管理器</a></div>
          <section class="hero">
            <div class="hero-copy"><span class="eyebrow">PIXEL ART COLLECTION</span><h1>让每一次专注，<br>都有喜欢的样子<span>。</span></h1><p>六种像素风格，同一个番茄钟。<br>先选感觉，再把它变成可复用的设计语言。</p><a class="hero-link" href="#style-grid">浏览风格样板</a></div>
            <div class="hero-art"><div class="art-window"><div class="window-bar"><span></span><span></span><span></span><small>your next focus space</small></div><PixelScene scene="meadow"/><div class="art-caption"><span>GROW AT YOUR OWN PACE</span><span>✦</span></div></div><span class="art-sticker">小小像素，慢慢生长</span></div>
          </section>
          <section id="style-grid" class="styles-section"><div class="section-heading"><div><span class="eyebrow">FIND YOUR STYLE</span><h2>哪一种，让你想按下开始？</h2></div><span class="section-note">相同内容 · 不同视觉语言</span></div>
            <div class="style-grid">
              <article v-for="candidate in candidates" :key="candidate.id" class="style-card" :data-candidate="candidate.id">
                <button class="card-preview" :aria-label="`放大体验 ${candidate.code} ${candidate.name}`" @click="openPreview(candidate)"><TimerPreview :candidate="candidate"/><span class="preview-overlay">放大体验</span></button>
                <div class="card-info"><div class="card-title"><span class="candidate-code">{{ candidate.code }}</span><h3>{{ candidate.name }}</h3><span v-if="candidate.recommended" class="suggest-tag">优先看看</span></div><p>{{ candidate.subtitle }}</p><div class="card-meta"><div class="palette" :aria-label="`${candidate.name}配色`"><i v-for="color in candidate.palette" :key="color" :style="{ background: color }"></i></div><span>游戏感 · {{ candidate.game }}</span></div><div class="rating-group" :aria-label="`对${candidate.name}的偏好`"><button v-for="label in ['喜欢', '一般', '不喜欢']" :key="label" :aria-pressed="ratings[candidate.id] === label" :class="{ chosen: ratings[candidate.id] === label }" @click="rate(candidate.id, label)">{{ label === '喜欢' ? '♡ ' : '' }}{{ label }}</button></div></div>
              </article>
            </div>
          </section>
          <section class="preference-section"><div><span class="eyebrow">YOUR TASTE, YOUR RULES</span><h2>选一种，也可以混搭喜欢的元素。</h2><p>例如：“喜欢 A 的小屋，B 的清晰布局，游戏元素少一点。”</p></div><div class="preference-fields"><label for="favorite">更倾向的方向</label><select id="favorite" v-model="favorite"><option value="">先看看，还没决定</option><option v-for="c in candidates" :key="c.id" :value="c.id">{{ c.code }} · {{ c.name }}</option></select><label for="notes">喜欢 / 想调整的部分（选填）</label><textarea id="notes" v-model="notes" rows="2" placeholder="比如：田园配色 + 更简洁的任务区"></textarea><button class="primary-button" @click="download">导出我的选择</button><p class="export-note">导出或打分不会自动批准正式风格；在对话中确认后继续。</p></div></section>
          <p class="page-footnote">上方六种比较样板为原创审美原型，示例数据只用于风格比较；完整番茄钟使用真实业务状态与独立组件。</p>
        </template>

        <template v-else-if="tab === 'references'">
          <div class="page-heading"><span class="eyebrow">REFERENCE DESK</span><h1>有来源的灵感，有边界的使用。</h1><p>外部原图与原创样板分开记录。来源不可访问或图像未审阅时，明确保留待验证状态。</p></div>
          <div class="research-banner"><strong>当前为首轮研究库</strong><p>19 条来源资料 + 6 张实际取得的官方参考预览。图片来自 Ninja Adventure 同一素材包，其他细分风格的原图覆盖仍不足。Figma Community、Game UI Database 等来源仍有访问缺口。</p></div>
          <label class="search-field"><span>搜索资料</span><input v-model="query" placeholder="搜索名称、作者、风格或类型"></label>
          <div class="filter-row" aria-label="来源筛选"><button v-for="filter in filters" :key="filter" :aria-pressed="sourceFilter === filter" :class="{ selected: sourceFilter === filter }" @click="sourceFilter = filter">{{ filter }}</button></div>
          <div class="reference-grid"><article v-for="r in filteredRefs" :key="r.id" class="reference-card"><div class="reference-cover" :class="{ blocked: r.evidence === 'blocked' }"><img v-if="images[r.id] && !failedImages[r.id]" :src="images[r.id]" :alt="`${r.name} 官方 CC0 预览图`" loading="lazy" referrerpolicy="no-referrer" @error="failedImages[r.id] = true"><template v-else><span>{{ r.platform }}</span><strong>{{ r.evidence === 'blocked' ? '来源待核查' : r.type }}</strong><small>{{ failedImages[r.id] ? '外部预览不可用，请打开来源' : '来源索引 · 原图未取得' }}</small></template></div><div class="reference-content"><div class="reference-meta">{{ r.id }}<span>{{ r.style }}</span></div><h3><a :href="r.url" target="_blank" rel="noopener noreferrer">{{ r.name }}</a></h3><p class="author">{{ r.author }}</p><p>{{ r.features }}</p><p class="reference-borrow">{{ r.borrow }}</p><span class="evidence-tag" :class="r.evidence">{{ evidenceLabel(r.evidence) }}</span><p class="license-note">{{ r.license }}</p></div></article></div>
          <p v-if="!filteredRefs.length" class="empty-state">没有匹配的资料，可以换个关键词。</p>
        </template>

        <template v-else-if="tab === 'engineering'">
          <div class="page-heading"><span class="eyebrow">BUILD WITH EVIDENCE</span><h1>能复用的先核实，需要做的再实现。</h1><p>基于仓库元数据、许可原文与关键源码。没有把“文档可用”写成“已经运行通过”。</p></div>
          <div class="decision-grid"><article><span>本轮原型</span><h3>Vue 3 + Vite</h3><p>复用工作区已安装版本，普通 CSS / SVG。无游戏引擎，无全局 UI 框架。</p></article><article><span>正式工程候选</span><h3>Token + 按需交互底座</h3><p>Pixelium 优先小样验证；复杂交互对比 Reka / shadcn-vue，确认后锁定。</p></article><article><span>展示与测试</span><h3>Storybook / Playwright</h3><p>Storybook 待 P05 集成；当前 Gallery 是审美原型，不能替代正式组件展示平台。</p></article></div>
          <div class="table-wrap"><table><caption>候选项目与复用策略（核查日期：2026-12-02）</caption><thead><tr><th>项目 / 技术栈</th><th>复用策略</th><th>许可 / 最近推送</th><th>限制与成本</th><th>证据</th></tr></thead><tbody><tr v-for="p in projects" :key="p.id"><td><a :href="p.url" target="_blank" rel="noopener noreferrer">{{ p.name }}</a><small>{{ p.stack }}</small></td><td>{{ p.strategy }}</td><td>{{ p.license }}<small>{{ p.pushedAt }}</small></td><td>{{ p.limits }}<small>预估改造成本：{{ p.cost }}（AI 判断）</small></td><td>源码已查<small>未实跑</small></td></tr></tbody></table></div>
          <div class="research-banner"><strong>组件策略</strong><p>Button / Panel / Progress 等按确认后的 Tokens 实现；Dialog / Select / Tabs 优先验证现有交互原语；Timer 计算逻辑与皮肤分离。完整矩阵与逐文件证据见 reports。</p></div>
        </template>

        <template v-else>
          <div class="page-heading"><span class="eyebrow">FROM REFERENCE TO REUSE</span><h1>每一步，都有实际证据。</h1><p>主视觉及完整番茄钟已获用户验收。规范、组件、业务与独立复用分开记录验证范围。</p></div>
          <div class="stage-list"><article v-for="s in stages" :key="s[0]" :class="s[3]"><span class="stage-number">{{ s[0] }}</span><div><h3>{{ s[1] }}</h3><p>{{ s[2] }}</p></div><span class="stage-state">{{ s[3] === 'confirmed' ? '方向已确认' : s[3] === 'partial' ? '已实现 · 有缺口' : s[3] === 'active' ? '进行中 · 待渲染验收' : '待前序验收' }}</span></article></div>
          <div class="decision-grid"><article><span>已确认</span><h3>方向、来源与规范有记录</h3><p>田园方向已确认，规范和候选组件已实现，授权与来源分别记录。</p></article><article><span>已运行</span><h3>构建与 DOM 契约测试</h3><p>独立库构建、状态与键盘事件测试已执行；DOM 环境不替代真实浏览器。</p></article><article><span>下一步</span><h3>补齐浏览器渲染验收</h3><p>验证字体、悬停、窄屏布局和原生 Dialog 后，再推进完整业务模板和跨项目复用。</p></article></div>
        </template>
        <p class="notice" role="status" aria-live="polite">{{ notice }}</p>
      </main>
    </div>
  </div>
  <dialog ref="modal" class="preview-dialog" aria-labelledby="preview-title" @click="(event) => { if (event.target === modal) modal?.close() }">
    <div class="dialog-heading"><div><span class="eyebrow">可交互视觉样板 · 非正式产品</span><h2 id="preview-title">{{ selected.code }} · {{ selected.name }}</h2></div><button class="close-button" autofocus @click="modal?.close()" aria-label="关闭预览">×</button></div>
    <div class="dialog-layout"><TimerPreview :key="selected.id" :candidate="selected" interactive/><div class="candidate-detail"><h3>{{ selected.subtitle }}</h3><dl><dt>组件形态</dt><dd>{{ selected.shape }}</dd><dt>美术表现</dt><dd>{{ selected.art }}</dd><dt>信息密度 / 游戏感</dt><dd>{{ selected.density }} / {{ selected.game }}</dd><dt>适用场景</dt><dd>{{ selected.use }}</dd><dt>优势</dt><dd>{{ selected.strength }}</dd><dt>设计边界</dt><dd>{{ selected.limit }}</dd></dl><p class="dialog-source-note">参考线索 {{ selected.refs.join(' / ') }}；不是对这些作品的截图复制。Game Boy / 街机是现代复古化表达，尚未做硬件规格还原。</p><div class="rating-group"><button v-for="label in ['喜欢', '一般', '不喜欢']" :key="label" :aria-pressed="ratings[selected.id] === label" :class="{ chosen: ratings[selected.id] === label }" @click="rate(selected.id, label)">{{ label }}</button></div></div></div>
  </dialog>
</template>
