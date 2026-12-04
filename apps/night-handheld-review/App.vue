<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { NightHandheldFrame, NightMilestone } from '../../styles/night-handheld/entry'
import { SfButton, SfProgress } from '../../styles/pixel-art/index'

const initialPage = 128
const totalPages = 240
const currentPage = ref(initialPage)
const dailyPages = computed(() => 18 + currentPage.value - initialPage)
const editing = ref(false)
const draft = ref('')
const notice = ref('')
const field = ref<HTMLInputElement>()
const recordAction = ref<HTMLElement>()

async function openEditor() {
  draft.value = String(currentPage.value)
  notice.value = ''
  editing.value = true
  await nextTick()
  field.value?.focus()
  field.value?.select()
}

async function closeEditor() {
  editing.value = false
  await nextTick()
  recordAction.value?.querySelector('button')?.focus()
}

function saveReading() {
  const value = Number(draft.value)
  if (!/^\d+$/.test(draft.value) || !Number.isInteger(value) ||
      value < currentPage.value || value > totalPages) {
    notice.value = `请输入 ${currentPage.value} 至 ${totalPages} 之间的整数页码。`
    field.value?.focus()
    return
  }
  currentPage.value = value
  notice.value = value === totalPages ? '本书已读完。' : `已记录至第 ${value} 页。`
  void closeEditor()
}
</script>

<template>
  <div class="sf-theme-night-handheld review-page">
    <header class="review-header"><strong>读档</strong></header>
    <main class="reading-review">
      <header>
        <h1>夜读掌机</h1>
        <p class="subtitle">彩屏掌机 × 夜读冒险</p>
        <p>《月光邮局》阅读记录。可以试着把进度记到 140 页，刷新后恢复初始数据。</p>
      </header>

      <NightHandheldFrame label="夜读掌机">
        <template #marking><span>READING POCKET COLOR</span><span>● ON</span></template>
        <div class="screen-heading"><b>夜读存档</b><span>本周 4 天</span></div>
        <div class="reading-scene" aria-hidden="true">
          <span class="stars">·　✦　　　·　　✧</span>
          <span class="moon"></span>
          <div class="hills"></div>
          <span class="post-office"><i></i><i></i></span>
        </div>
        <header class="book">
          <p>林间 · 小说</p>
          <h2>月光邮局</h2>
        </header>
        <SfProgress :label="`${currentPage} / ${totalPages} 页`" :value="currentPage" :max="totalPages" />
        <p class="today">今日已读 <b>{{ dailyPages }}</b> 页</p>
        <div ref="recordAction" class="record-action">
          <SfButton v-if="!editing" type="button" @click="openEditor">＋ 记录阅读</SfButton>
          <form v-else @submit.prevent="saveReading">
            <label for="reading-page">本次读到第几页？</label>
            <input id="reading-page" ref="field" v-model="draft" type="text" inputmode="numeric">
            <div class="form-actions">
              <SfButton type="submit">保存记录</SfButton>
              <SfButton variant="secondary" @click="closeEditor">取消</SfButton>
            </div>
          </form>
        </div>
        <p v-if="notice" class="notice" role="status">{{ notice }}</p>
        <NightMilestone v-if="currentPage * 2 >= totalPages" title="半程纪念" description="已读过全书的一半" />
        <template #footer>
          <span>READ / SAVE</span>
          <span class="controls"><i></i><i></i><i></i></span>
        </template>
      </NightHandheldFrame>
    </main>
  </div>
</template>

<style scoped>
.review-page {
  min-block-size: 100vh;
  background: var(--nh-page);
  color: var(--nh-ink);
  font-family: var(--nh-font);
}
.review-header {
  box-sizing: border-box;
  max-width: 1500px;
  margin-inline: auto;
  padding: var(--nh-page-header-padding);
  border-bottom: var(--nh-border-fine) solid var(--nh-page-divider);
  font-size: var(--nh-text);
  line-height: var(--nh-line);
}
.reading-review {
  display: grid;
  grid-template-columns: minmax(0, 320px) minmax(0, 470px);
  justify-content: center;
  align-items: start;
  box-sizing: border-box;
  gap: clamp(28px, 7vw, 100px);
  padding: clamp(30px, 6vw, 78px) var(--nh-space-4);
}
.reading-review > header { padding-top: clamp(0px, 5vw, 80px); }
h1 { font-size: clamp(29px, 5vw, 50px); margin: 0; }
.reading-review > header p { line-height: var(--nh-line); color: var(--nh-muted); }
.reading-review > header .subtitle { color: var(--nh-action); font-weight: 700; }
.screen-heading { display: flex; justify-content: space-between; border-bottom: var(--nh-border-strong) solid var(--nh-progress-edge); padding-bottom: var(--nh-space-1); }
.reading-scene { position: relative; overflow: hidden; block-size: 102px; background: var(--nh-night-bg); border-block: var(--nh-border-fine) solid var(--nh-night-scene-edge); box-sizing: border-box; margin-block: var(--nh-space-2) var(--nh-space-4); }
.stars { position: absolute; inset: 12px auto auto 22px; color: var(--nh-night-star); font-size: var(--nh-symbol); }
.moon { position: absolute; inset: 23px 49px auto auto; inline-size: 25px; block-size: 25px; background: var(--nh-night-moon); box-shadow: 5px -4px 0 var(--nh-night-bg); }
.hills { position: absolute; inset: auto 0 0; block-size: 55px; background: var(--nh-night-hills); clip-path: polygon(0 65%,18% 65%,18% 35%,32% 35%,32% 65%,50% 65%,50% 5%,63% 5%,63% 40%,78% 40%,78% 65%,100% 65%,100% 100%,0 100%); }
.post-office { display: flex; position: absolute; inset: auto auto 11px 24px; inline-size: 42px; block-size: 32px; gap: 6px; justify-content: center; align-items: center; background: var(--nh-night-building); border-top: 5px solid var(--nh-night-roof); box-shadow: 4px 4px 0 var(--nh-bezel); }
.post-office i { inline-size: 6px; block-size: 9px; background: var(--nh-night-window); }
.book p, .today { margin: 0 0 var(--nh-space-1); }
.book p { color: var(--nh-muted); }
.book h2 { font-size: var(--nh-title); margin: 0 0 var(--nh-space-2); }
.record-action { margin: var(--nh-space-3) 0 var(--nh-space-4); }
.record-action :deep(button) { inline-size: 100%; }
.record-action :deep(.sf-button[data-variant="primary"]) { box-shadow: var(--nh-action-shadow); }
.form-actions { display: grid; grid-template-columns: 1fr 1fr; gap: var(--nh-space-1); }
form input { display: block; inline-size: 100%; min-block-size: var(--nh-target); margin: var(--nh-space-1) 0; border: var(--nh-border-strong) solid var(--nh-progress-edge); padding: var(--nh-space-1); color: var(--nh-ink); font: inherit; }
.notice { margin: 0 0 var(--nh-space-2); }
.controls { display: flex; align-items: center; gap: var(--nh-space-2); }
.controls i { border-radius: 50%; inline-size: 26px; block-size: 26px; background: var(--nh-night-window); }
.controls i:first-child { inline-size: 28px; block-size: 9px; border-radius: 4px; background: var(--nh-milestone-bg); transform: rotate(-20deg); }
.controls i:last-child { background: var(--nh-night-roof); }
@media (max-width: 720px) {
  .reading-review { grid-template-columns: minmax(0, 470px); }
  .reading-review > header { padding-top: 0; }
}
</style>
