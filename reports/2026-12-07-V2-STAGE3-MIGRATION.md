# Frontend Style Factory V2 Stage 3 全量迁移、硬件壳归位与技能收口实证报告

- **日期**：2026-12-07
- **分支与工作区**：`v2-factory`（基线 `c6ed205ecbfdd186980192ea2011266b92d404e7`，独立 Orca 工作区 `/Users/lomzxz/orca/workspaces/frontend-style-library/v2-factory`，未触碰原 `main` 目录且未推送远端）
- **治理阶段对应**：V2 标准化组件工厂 Stage 3（对应既有 P04/P05/P08/P09/P10 治理口径中的全量通用资产迁移、硬件壳扩展归位、技能与双模式索引收口、两类差异化业务同步演练及全量离线检阅台建设；本阶段不覆盖或修改任何 V1 已发行文件）
- **前置门禁补录**：已在 `reports/2026-12-06-V2-STAGE2-SMOKE.md` 补录 2026-12-07 用户 Stage 2 人工视觉验收记录（原文：`验收通过，继续进入 Stage 3 全量迁移既有组件`，对应 Stage 2 检阅台 SHA-256 `da3fa4ebf0d3af598de52a1bf05862c211d1ff6afd75f0a67c36d8c62fac41ec`）。
- **当前生命周期声明（严格诚实，绝不自动晋升）**：
  - `core/components/` 9 件模具（含本轮新迁入 6 件：`SfInput`、`SfDateInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTabs`）与 `core/blocks/` 1 件通用展示块（`SfTimerDisplay`）：最高登记为 **`Implemented`**，零风格条件分支、零业务逻辑。
  - `styles/night-handheld/v2/extensions/` 2 件硬件扩展（`NightHandheldFrame` + 本轮归位的 `NightMilestone`）：**`Implemented`**。
  - `pixel-art`（`2.0.0-draft.2`）与 `night-handheld`（`2.0.0-draft.3`）V2 风格包：**`Implemented`**，`productionReady: false`。
  - `soft-aura`（`2.0.0-draft.2`）实验对照皮肤：保持 **`Draft`**，`directionConfirmed: false`、`productionReady: false`。
  - **未获本轮全量 10+2 离线检阅台人工视觉验收与正式发行复核前，所有 V2 资产均不晋升为 `Verified` 或 `Stable`。**

---

## 1. Stage 3 核心交付清单

### 1.1 全量 `core/` 10 件无皮肤零分支模具（9 Components + 1 Block）

| 资产 ID | 层级 / 引擎 | 目录四件套 | 本轮状态与核心契约 | 当前生命周期 |
| :--- | :--- | :--- | :--- | :--- |
| `SfButton` | `components` / `native` | `core/components/SfButton/*` | Stage 2 基线保留，`.vue` 源码零改动 | `Implemented` |
| `SfPanel` | `components` / `native` | `core/components/SfPanel/*` | Stage 2 基线保留，`.css` 强化直接子代选择器防嵌套污染 | `Implemented` |
| `SfDialog` | `components` / `reka-ui` | `core/components/SfDialog/*` | Stage 2 基线保留，Portal 主题穿透与焦点恢复 | `Implemented` |
| `SfInput` | `components` / `native` | `core/components/SfInput/*` | **本轮迁入**：`v-model`、`label`、`help`/`error`/`disabled`/`required`/`placeholder`/`type`、`useId()` 与 `aria-invalid`/`aria-describedby` | `Implemented` |
| `SfDateInput` | `components` / `native` | `core/components/SfDateInput/*` | **本轮迁入**：保留原生 `<input type="date">` 体验（延续 iQOO 13 真机已验收交互特征），支持 `YYYY-MM-DD`/空串、`min`/`max` 与 ARIA 绑定 | `Implemented` |
| `SfCheckbox` | `components` / `native` | `core/components/SfCheckbox/*` | **本轮迁入**：`v-model` + `v-model:indeterminate`；点击变更自动清除 `indeterminate` 并通知父组件，暴露 `data-sf-state="checked\|unchecked\|indeterminate\|disabled"` | `Implemented` |
| `SfSelect` | `components` / `native` | `core/components/SfSelect/*` | **本轮迁入**：原生 `<select>` + 独立包裹层几何居中箭头（实测三风格最大偏移 ≤ `0.0039px`） | `Implemented` |
| `SfProgress` | `components` / `native` | `core/components/SfProgress/*` | **本轮迁入**：确定/不确定进度、边界裁剪 `0..max`、`root/header/label/value/track/fill` 钩子；完美还原 `pixel-art` 青绿与 `night-handheld` 2px 夹心橘色轨 | `Implemented` |
| `SfTabs` | `components` / `reka-ui` | `core/components/SfTabs/*` | **本轮迁入升级**：基于 Reka UI `TabsRoot/List/Trigger/Content`，自动激活 + `ArrowLeft`/`ArrowRight`/`Home`/`End`/跳过 disabled 键盘导航 + 空值/无效值回落首个可用项/全禁用零选中 | `Implemented` |
| `SfTimerDisplay` | `blocks` / `native` | `core/blocks/SfTimerDisplay/*` | **本轮迁入**：内部复用 `SfButton`（`internalDeps: ["SfButton"]`），纯展示 `MM:SS` 与 `start`/`pause`/`reset` 派发、`#caption` 插槽，零 `setInterval`/存储/奖励，消费锁定 `--sf-color-timer` | `Implemented` |

### 1.2 `night-handheld` 硬件扩展归位（2 件）

- `styles/night-handheld/v2/extensions/NightHandheldFrame/`（Stage 2 既有，`Implemented`）
- `styles/night-handheld/v2/extensions/NightMilestone/`（**本轮归位**，`Implemented`）：四件套齐全，纯展示无业务状态，支持 `title`/`description`/`icon`/`as` 与 `#icon`/`#default` 插槽，100% 消费 `--sf-*` / `--sf-shell-*` 令牌。

### 1.3 三流派 V2 皮肤全量补齐（100% Token 化）

1. **`pixel-art`（`2.0.0-draft.2`，`Implemented`）**：2px 橄榄方框输入/选择/复选、0.0039px 几何居中像素箭头、独立锁定青绿进度（`#577f78` / `#e1e9e4`）、硬朗田园标签页、独立锁定蓝灰倒计时（`#4c657b` + FusionPixel 3.75rem + 4px 像素破口按钮）；切换 `tomato` 强调色时计时/进度/焦点/错误色保持锁定不变。
2. **`night-handheld`（`2.0.0-draft.3`，`Implemented`）**：奶油屏内嵌感表单与钴蓝下拉箭头、3D 掌机开关复选框、标志性 **2px 内边距夹心橘色轨道进度条**（`#806fa0` 边 + `#e8dbbe` 轨 + `#b34a12` 橘色填充）、淡紫卡带托盘 + 钴蓝 3D 激活标签、高可读 LCD 屏内 `SfTimerDisplay` + 3D 实体键帽，与 `NightHandheldFrame` + `NightMilestone` 无缝融合。
3. **`soft-aura`（`2.0.0-draft.2`，保持 `Draft` 实验对照皮肤）**：12px 柔光圆角表单与紫罗兰弥散聚焦环、6px 发光复选框、8px 胶囊渐变细长进度条、胶囊分段式标签栏、留白居中柔光 `SfTimerDisplay` 与胶囊按钮。

### 1.4 全量多风格离线检阅台 `workbench/`

- 展示全部 10 件 `core` 模具 + 2 件 `night-handheld` 硬件扩展，按「按钮与面板 / 表单控件组 / 反馈与导航 / 通用展示块与掌机扩展」4 大模块组织，演示计时器独立隔离在 `workbench/fixtures/demoTimer.ts` 中，绝不污染 `core/` 源码；
- 完整支持 7 态全局状态矩阵：`normal` / `disabled` / `loading` / `error` / `long-zh` / `empty` / `reduced-motion`，以及三流派并排 / 双复古 / 单风格精检、业务强调色、1280 / 768 / 390 视口切换、实时代码与 `sync-consumer.mjs` 命令生成、三层 Token 检视器；
- **单文件离线导出产物**：`/Users/lomzxz/orca/workspaces/frontend-style-library/v2-factory/dist-v2/workbench-standalone.html`
  - 文件大小：`1,258,210` bytes
  - 文件 SHA-256：`452bd7ab4df5b0dc20680b9b8097194592f316d3d31d84cf2c0031ec9d2505b1`
  - 离线自检：零外部 `<script src>` / `<link rel="stylesheet">` / `http(s)://`、内嵌 Base64 FusionPixel `.woff2` 字体、内嵌完整 `THIRD PARTY NOTICES`（Vue + Reka UI + OFL 上游许可）。

### 1.5 技能与索引双模式收口（兼容 V1 与 V2）

- `skills/style-consumer/scripts/inspect-style.mjs`：100% 保持 V1 `schemaVersion: 1` 行为兼容（`tests/style-inspector.test.mjs` 12/12 全绿），同时原生支持 V2 `schemaVersion: 2`（支持 `--registry v2/registry.json` 或自动检测 `schemaVersion === 2`），校验全部 `core.styles` / `core.components` / `core.blocks` / `style.files` / `extensions` / `assets` 文件级 SHA-256、输出 `runtimeContract`、生命周期状态并执行 `--require-stable` 拦截；
- 同步升级 `skills/style-builder/SKILL.md`、`skills/style-consumer/SKILL.md`、`skills/style-builder/references/asset-contract.md` 与 `skills/style-consumer/references/report-contract.md`，完整纳入 V2 四层架构、`token-schema.json`、`factory/` 五大脚本、`style-lock.json` 与 `sync-consumer` 同步审计闭环，同时明确兼容 V1 存量业务消费；
- 调整 `factory/sync-consumer.mjs` 的 `buildStyleCssEntry` 导入顺序为 `core-style → tokens → fonts → style → skin`，与检阅台层叠顺序完全一致。

---

## 2. 分项验证证据（严格分离：V1 回归 / V2 静态审计 / DOM 单测 / 消费同步沙盒 / 真实浏览器 / 待人工验收）

### 2.1 V1 零回归与工程门禁

- `npm run check`：通过（V1 根 `registry.json`、`styles/pixel-art/tokens.*`、`styles/pixel-art/components.css` 103/103 Token 覆盖、8 组对比度、`reports/status.json` 零破坏）
- `npm test`：通过（**54 / 54 Node 测试 + 59 / 59 Vitest DOM 测试 = 113 / 113 全部通过**，含 V1 既有 `tests/style-inspector.test.mjs` 12/12 全绿）
- `npm run typecheck`（`vue-tsc --noEmit -p tsconfig.json`，`strict: true` + `strictTemplates: true`）：通过，**0 错误**
- `npm run check:lockfile`：通过（230 个锁定包校验通过）

### 2.2 V2 数据驱动流水线与静态审计

- `npm run v2:tokens:check`：通过（3 套风格均满足 75 项 L1 语义契约，无漂移；`night-handheld` 149 键、`pixel-art` 104 键、`soft-aura` 122 键）
- `npm run v2:registry:check`：通过（`v2/registry.json` 与 `core/index.ts` 与盘面完全一致：9 Components + 1 Block + 2 Extensions + 3 Styles）
- `npm run v2:audit`：通过，报告归档于 `reports/v2-factory-audit.json`
  - PostCSS Token 覆盖率：**562 / 562 = 100%**（覆盖全部 17 个 CSS 文件：`core/styles/*`、全部 10 件 `core` CSS、3 套 `skin.css` 及 2 件 `night-handheld` 扩展 CSS）
  - 业务隔离静态扫描：13 个源码文件，**0 违禁**（零 `localStorage`/`sessionStorage`/`indexedDB`/`setInterval`/`fetch`）
  - Anatomy 契约与生命周期检查：**12 / 12 通过**
  - Registry SHA-256 校验：**48 / 48 通过**
  - 全风格 WCAG 对比度审计（涵盖 `pixel-art` + `tomato`、`night-handheld` 含深色屏框标题带、`soft-aura` + `coral`）：**全部通过，0 报错**

### 2.3 DOM 单元测试（jsdom，明确不冒充真实浏览器）

- 全部 10+2 件 V2 资产 Vitest 单测均独立通过：
  - `SfButton.spec.ts`（4/4）、`SfPanel.spec.ts`（3/3）、`SfDialog.spec.ts`（5/5）
  - `SfInput.spec.ts`（2/2）、`SfDateInput.spec.ts`（2/2）、`SfCheckbox.spec.ts`（2/2）、`SfSelect.spec.ts`（2/2）、`SfProgress.spec.ts`（2/2）、`SfTabs.spec.ts`（2/2）、`SfTimerDisplay.spec.ts`（2/2）
  - `NightHandheldFrame.spec.ts`（2/2）、`NightMilestone.spec.ts`（2/2）

### 2.4 两类差异化业务 `sync-consumer` 沙盒消费验证（`tests/v2-factory.test.mjs`，11 / 11 通过）

- **业务 A（`apps/pomodoro-v2`）**：`sync-consumer init --style pixel-art --accent tomato --components SfPanel,SfProgress,SfTabs,SfDialog,SfTimerDisplay,SfDateInput --with-fonts`
  - 自动展开 `internalDeps: ["SfButton"]`（共 7 件 `core` 同步入库），写入 `vue` 与 `reka-ui` 依赖及 FusionPixel OFL 上游许可，`style-lock.json` 记录 `registrySha256` 与 `commit` 且零宿主机绝对路径泄漏；
  - `verify --json` 通过；模拟篡改 `SfTimerDisplay.vue` 后被 `verify --json` 精确报告并阻断 `update`，恢复后复检通过。
- **业务 B（`apps/reading-v2`）**：`sync-consumer init --style night-handheld --components SfPanel,SfInput,SfSelect,SfCheckbox,SfProgress,SfDialog --extensions NightHandheldFrame,NightMilestone --no-fonts`
  - 自动展开 `SfButton` 并连同 6 件通用模具 + 2 件掌机专属扩展件一并同步至 `index.ts` 与 `style.css`，零绝对路径泄漏；
  - 完整演练 `add`（增量追加 `SfTabs`）→ `diff`（零漂移）→ `update` → `verify --json` 全部通过。
- **`inspect-style.mjs` V2 自动化验证**：验证读取 `v2/registry.json`（API 与 CLI）、核验全量文件哈希、篡改拦截及 `--require-stable` 阻断非 `Stable` V2 风格。

### 2.5 真实浏览器实测（Orca 内置 Chromium 浏览器，直接加载离线 `file://.../dist-v2/workbench-standalone.html`）

> **真实浏览器实测发现并当场修复的 3 项真实缺陷**：
> 1. **`SfTabs` 在后台/非聚焦 Chromium 标签页下的键盘自动激活同步**：Reka UI 的 `RovingFocus` 会同步移动 `document.activeElement`，但在 `document.hasFocus() === false` 的嵌入式标签页中 Chromium 不会立即派发 `focus` 事件导致 `TabsTrigger.onFocus` 延迟；在 `SfTabs.vue` 的 `TabsList` 补充微任务检查聚焦项 `data-value` 与受控值同步后，真实 `ArrowRight`/`ArrowLeft`/`Home`/`End` 均即时切换标签与面板并自动跳过禁用项。
> 2. **CSS Level 4 `:where(...::after)` / `:where(...::placeholder)` 选择器失效**：初版 `SfCheckbox.css` 与 `SfInput.css` 将伪元素写在 `:where(...)` 内部导致 Chromium 丢弃勾选对勾、半选短横与占位符规则；通过视觉截图检视发现后改为 `:where(...)::after` / `:where(...)::placeholder`，重新导出并复测截图，三流派白色对勾与半选短横均清晰呈现。
> 3. **容器后代 `[data-sf-part="label"]` 样式泄漏至嵌套 `SfButton`**：初版 `SfTimerDisplay.css` 使用后代选择器 `[data-sf-component="timer-display"] [data-sf-part="label"]`，覆盖了嵌套在其内部的 `SfButton` 的 `[data-sf-part="label"]` 文字色（导致三流派倒计时主按钮出现深色字）；同步将 `SfTimerDisplay`、`SfPanel`、`SfTabs` 及三套 `skin.css` 的容器子部件改为直接子代选择器 `>` 后，重新导出复测主按钮文字恢复为高对比 `rgb(255, 246, 223)`（`pixel-art`）与 `rgb(255, 255, 255)`（`night-handheld` / `soft-aura`）。

| 核验项 | 实测方式与观测结果 | 结论 |
| :--- | :--- | :--- |
| 离线零外链与零控制台错误 | 直接通过 `file://` 打开最终导出产物（SHA-256 `452bd7ab...`）：`performance.getEntriesByType('resource').length === 0`，全程交互 `console.entries === []` | **通过** |
| `SfTabs` 真实键盘导航与禁用跳过 | 聚焦 `focus` 后依次发送真实 `ArrowRight`（跳过禁用 `locked` → `review`）、`End`（→ `archive`）、`ArrowRight`（循环 → `focus`）、`ArrowLeft`（循环 → `archive`）、`Home`（→ `focus`），每次 `aria-selected`、焦点与可见面板同步切换 | **通过** |
| `SfSelect` 箭头几何垂直居中 | 计算三流派 `<select>` 与 `<svg>` 中心 Y 差值：`pixel-art: 0.0039px`、`night-handheld: 0px`、`soft-aura: 0px`（全部 ≤ `1px`） | **通过** |
| `SfCheckbox` 半选态点击清除 | 点击半选复选框前 `data-sf-state="indeterminate"` / `indeterminate=true` / `aria-checked="mixed"`；点击后立即变为 `data-sf-state="checked"` / `indeterminate=false` / `aria-checked=null`，勾选对勾与半选短横截图清晰可见 | **通过** |
| `SfInput` / `SfDateInput` 输入与错误态 | 输入中文文本与日期 `2026-12-20`，切换 `error` 态后 `aria-invalid="true"`、3 个 `role="alert"` 全部就位 | **通过** |
| `SfProgress` 专属色与 `night-handheld` 2px 夹心轨 | `pixel-art`（切换 `tomato` 后仍锁定）填充 `rgb(87, 127, 120)` / 轨 `rgb(225, 233, 228)`；`night-handheld` 轨高 `14px`、`padding: 2px`、边 `rgb(128, 111, 160)`、轨 `rgb(232, 219, 190)`、填充 `rgb(179, 74, 18)`；`soft-aura` `8px` 渐变细轨 | **通过** |
| `SfTimerDisplay` 蓝灰倒计时与启停重置 | `pixel-art` 切换 `tomato` 后数字仍锁定 `rgb(76, 101, 123)`（`#4c657b`）；点击 `5 秒验收样例` → `00:05`，启动 → `running`（`暂停`），暂停 → `paused`（`开始专注`），重置 → `25:00`；三流派主按钮文字高对比通过 | **通过** |
| `SfDialog` Portal 穿透与 Escape 恢复焦点 | `pixel-art`（`tomato`）与 `night-handheld` 弹窗均挂于 `BODY` 并正确镜像 `data-sf-portal-theme`/`data-sf-accent`，嵌套 `SfInput` 正常渲染，按真实 `Escape` 后关闭并将 `document.activeElement` 精确归还触发按钮 | **通过** |
| `reduced-motion` 动效归零 | 开启检阅台 `reduced-motion` 态后，三流派按钮 `transitionDuration` 与不确定进度条 `animationDuration` 均归零为 `0s` | **部分核验（见范围限制）** |
| `Mobile 390px` + `long-zh` 零横向溢出 | 切换 `Mobile 390px` + `long-zh` 稳态实测：`frameWidth === 390px`；三套风格全量 10+2 资产均无横向溢出（`pixel-art: 386===386`、`night-handheld: 386===386`、`soft-aura: 388===388`），`NightHandheldFrame` 内屏 `frameClient===frameScroll===350`、`screenClient===screenScroll===282` | **条件通过（见范围限制）** |

#### 诚实范围限制与待人工验收边界

1. **宿主视口与真机边界**：`Mobile 390px` 核验通过检阅台精确 390px 视口容器完成，不替代真实手机（如 iQOO 13）触控、物理屏幕与原生日期弹窗手感实测。
2. **操作系统级 `prefers-reduced-motion` 限制**：已验证三套风格自动生成的 `@media (prefers-reduced-motion: reduce)` 规则与检阅台预览态归零，未在操作系统辅助功能层做实机切换复测。
3. **人工视觉验收与发行门禁尚未完成**：本轮全部 10+2 件 V2 资产与 `pixel-art`/`night-handheld` V2 风格包最高登记为 `Implemented`（`productionReady: false`），`soft-aura` 保持 `Draft`（`directionConfirmed: false`、`productionReady: false`）。须待用户在桌面与手机浏览器中双击打开离线 `dist-v2/workbench-standalone.html` 完成人工视觉验收，并经正式发行复核后，方可决定是否晋升 `Verified`/`Stable` 或将 `v2/registry.json` 收口至仓库根 `registry.json`。

---

## 3. 归档截图证据

- [stage3-three-styles-overview.png](screenshots/v2-stage3/stage3-three-styles-overview.png)：Stage 3 全量离线检阅台顶部控制台与三流派并排总览
- [stage3-forms-and-tabs.png](screenshots/v2-stage3/stage3-forms-and-tabs.png)：三流派表单控件组（`SfInput` / `SfDateInput` / `SfSelect` 居中箭头 / `SfCheckbox` 勾选与半选态）与 `SfProgress` / `SfTabs` 同屏对比
- [stage3-timer-and-progress.png](screenshots/v2-stage3/stage3-timer-and-progress.png)：`pixel-art`（`tomato` 强调下锁定蓝灰 FusionPixel 倒计时）、`night-handheld`（卡带标签 + 2px 夹心进度 + 3D 键帽倒计时）与 `soft-aura` 同屏对比
- [stage3-night-handheld-full.png](screenshots/v2-stage3/stage3-night-handheld-full.png)：`night-handheld` 单风格精检（`NightHandheldFrame` + 屏内 `SfTimerDisplay` + `NightMilestone` + 底部装饰键与全量资产清单）
- [stage3-mobile-390.png](screenshots/v2-stage3/stage3-mobile-390.png)：`Mobile 390px` 窄屏 + `long-zh` 超长中文压测（零横向溢出）

---

## 4. 人工视觉验收记录（2026-12-07 补录）

- **验收日期**：2026-12-07
- **验收原文**：`验收通过，马上补跑两类真实业务端到端复用实证并准备 V2 正式发行复核`
- **对应验收制品**：`dist-v2/workbench-standalone.html`（Stage 3 全量 10+2 离线单文件三流派检阅台）
- **制品 SHA-256**：`452bd7ab4df5b0dc20680b9b8097194592f316d3d31d84cf2c0031ec9d2505b1`
- **验收范围与生命周期结论**：
  - 确认全部 10 件 `core/` 无皮肤模具（`SfButton`、`SfPanel`、`SfDialog`、`SfInput`、`SfDateInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTabs`、`SfTimerDisplay`）、2 件 `night-handheld` 硬件扩展（`NightHandheldFrame`、`NightMilestone`）以及 `pixel-art`（`2.0.0-draft.2`）、`night-handheld`（`2.0.0-draft.3`）V2 风格包在全量检阅台中的视觉呈现与交互基线通过人工视觉验收；
  - 依据 `factory/lib/lifecycle.mjs` 规则（`interactionTests` + `tokenAudit` + `visualAudit` + `humanAcceptance` 四项证据齐备且零阻塞问题），上述 10+2 件资产与双复古风格包晋升至 **`Verified`**（仍保持 `productionReady: false`）；
  - `soft-aura`（`2.0.0-draft.2`）实验对照皮肤明确保持 **`Draft`**（`directionConfirmed: false`、`productionReady: false`）；
  - 本次人工验收不自动触发 `Stable` 晋升或 `v2.0.0` 发行；须待两类真实业务端到端复用实证（`examples-v2/pomodoro-v2` 与 `examples-v2/reading-v2`）与正式《V2 发行复核表》提交并获用户明确批复后方可决定是否发行 `Stable`。
