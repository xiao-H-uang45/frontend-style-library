# Frontend Style Factory V2 Stage 2 冒烟验证与实证报告

- **日期**：2026-12-06
- **分支与基线**：`v2-factory`（基于 Stage 1 基线 `0a8ab6663169beef6380216742f11438cf2576c4`）
- **治理阶段对应**：V2 标准化组件工厂 Stage 2（对应既有 P04/P05/P08/P09 治理口径中的双风格模具验证、离线检阅台与消费同步闭环；本阶段不覆盖或修改 V1 已发行资产）
- **当前最高生命周期状态**：**`Implemented`**（3 件标杆模具 `SfButton` / `SfPanel` / `SfDialog` 与 2 套 V2 皮肤 `pixel-art` / `night-handheld` 均未晋升 `Verified` 或 `Stable`，`productionReady: false`；须待用户打开单文件离线检阅台人工视觉验收后再评估是否进入 Stage 3）

---

## 1. Stage 2 交付清单

### 1.1 `core/components/` 首批 3 件标杆模具（一组件一目录四件套）

| 组件 ID | 引擎类型 | 目录与四件套 | 核心契约与 Anatomy | 当前状态 |
| :--- | :--- | :--- | :--- | :--- |
| `SfButton` | `native` | `core/components/SfButton/{SfButton.vue,SfButton.css,SfButton.spec.ts,meta.json}` | `variant: primary\|secondary\|quiet\|danger`、`size: small\|medium\|large`、`type`、`disabled`、`loading`、`@click`；钩子 `data-sf-component="button"`、`data-sf-part="root\|busy\|label"`、`data-sf-state="idle\|loading\|disabled"`；仅消费 L1 + L2 兜底变量，零具体风格硬编码 | `Implemented` |
| `SfPanel` | `native` | `core/components/SfPanel/{SfPanel.vue,SfPanel.css,SfPanel.spec.ts,meta.json}` | `title`、`as: section\|article\|div`、`#default` / `#actions` / `#footer` 插槽、`useId()` 多根安全 `aria-labelledby`；钩子 `data-sf-component="panel"`、`data-sf-part="root\|header\|title\|actions\|body\|footer"` | `Implemented` |
| `SfDialog` | `reka-ui` | `core/components/SfDialog/{SfDialog.vue,SfDialog.css,SfDialog.spec.ts,meta.json}` | 内部组合 Reka UI `DialogRoot/Portal/Overlay/Content/Title/Description/Close`，复用 `SfButton` 关闭键；对外受控 API `v-model:open`、`title`、`description`、`closeLabel`、`closeOnBackdrop`、`#default`、`#footer`、`@close`；Portal 挂载至 `document.body` 时自动镜像 `.sf-theme`、`sf-theme-<id>`、`data-sf-portal-theme`、`data-sf-accent` 且零 `:root` 污染；钩子 `data-sf-component="dialog"`、`data-sf-part="root\|overlay\|content\|header\|title\|description\|body\|footer\|close"`、`data-sf-state="open\|closed"` | `Implemented` |

### 1.2 双风格 V2 `skin.css`（同一套 `.vue` 源码零条件分支换肤）

- `styles/pixel-art/v2/skin.css`（Meadow + `tomato` 强调）：
  - 复现 V1 已验收 `SfButton` 4px 方形像素破口（双伪元素 `::before`/`::after` + `clip-path: var(--sf-shape-button-corners)` + `filter: var(--sf-comp-button-shadow-filter)`，按压 2px 位移且不裁切热区与焦点环）；
  - 复现 `SfPanel` 4px 结构圆角奶油底 + 2px 橄榄边框 + 3px 橄榄硬阴影；
  - 呈现 `SfDialog` 奶油模态面板 + 橄榄描边硬阴影 + 像素破口关闭按钮，并支持 `[data-sf-accent="tomato"]` 仅切换行动强调而不污染焦点/错误/计时/进度色。
- `styles/night-handheld/v2/skin.css`（夜读掌机）：
  - 同一套 `SfButton`/`SfPanel`/`SfDialog` 模具零修改呈现钴蓝边框 + 3px 淡紫硬阴影主按钮、奶油底钴蓝字次按钮、奶油屏+淡紫边+淡紫顶栏面板、深色掌机屏框感弹窗（`12px solid #262746` 外框 + 奶油内屏 + 玫瑰红焦点环）。

### 1.3 多风格交互检阅台与单文件离线打包器

- 源码入口：`workbench/{index.html,main.ts,App.vue,workbench.css,panels/StyleStage.vue,panels/SnippetPanel.vue,panels/TokenInspector.vue}` + `vite.v2-workbench.config.mjs` + `workbench/export-standalone.mjs`
- 离线导出文件：`/Users/lomzxz/orca/workspaces/frontend-style-library/v2-factory/dist-v2/workbench-standalone.html`
- 文件大小：`1,133,613` bytes
- 文件 SHA-256：`80428d325a3f9ce2b5386372f4cd793115105adb445ac0df9567e947420622b2`
- 离线自检结果：
  - 零外部 `<script src>`：通过
  - 零外部 `<link rel="stylesheet">`：通过
  - 零外部 `http(s)://` 或未内联 `.woff2` 字体引用：通过
  - 内嵌 Base64 `fusion-pixel-12px-proportional-zh_hans.woff2`（`data:font/woff2;base64,`）：通过
  - 内嵌完整 `THIRD PARTY NOTICES`（含 `vue` MIT、`reka-ui` MIT + `NOTICE`、FusionPixel OFL-1.1 及上游许可）：通过

---

## 2. 分项验证证据（严格分离：构建 / 静态审计 / DOM 单测 / 消费同步 / 真实浏览器 / 人工验收）

### 2.1 V1 零回归与工程门禁

- `npm run check`：通过（V1 根 `registry.json`、`styles/pixel-art/tokens.*`、`reports/status.json` 及既有离线预览零破坏）
- `npm test`：通过（既有 Node 测试 + 既有 V1 Vitest DOM 测试 + 新增 V2 测试全部通过）
- `npm run typecheck`（`vue-tsc --noEmit -p tsconfig.json`，`strict: true` + `strictTemplates: true`，覆盖 V1 + `core/**` + `workbench/**`）：通过，0 错误
- `npm run check:lockfile`：通过

### 2.2 V2 数据驱动流水线与静态审计

- `npm run v2:tokens:check`：通过（`pixel-art` 与 `night-handheld` 均完整满足 75 项 L1 语义契约，无漂移）
- `npm run v2:registry:check`：通过（`v2/registry.json` 与 `core/index.ts` 与盘面文件及 SHA-256 完全一致，含 3 件 Core 组件与 2 套风格包）
- `npm run v2:audit`：通过，输出归档于 `reports/v2-factory-audit.json`
  - PostCSS Token 覆盖率：**157 / 157 = 100%**（涵盖 `core/styles/*`、`core/components/*/*.css` 与双风格 `skin.css`）
  - 业务隔离扫描：4 个代码文件，**0 违禁**
  - Anatomy 契约检查：3 / 3 通过
  - Registry SHA-256 校验：18 / 18 通过
  - 双风格（含 `tomato` 业务强调）WCAG 对比度审计：全部通过

### 2.3 DOM 单元测试（jsdom，明确不冒充真实浏览器）

- `core/components/SfButton/SfButton.spec.ts`：4 / 4 通过（默认语义与 Anatomy 钩子、全变体/全尺寸/type、idle/disabled/loading 点击拦截、原生无障碍属性透传）
- `core/components/SfPanel/SfPanel.spec.ts`：3 / 3 通过（`section`/`article`/`div`、`aria-labelledby` 绑定、可选插槽省略、多实例 `useId()` 唯一性）
- `core/components/SfDialog/SfDialog.spec.ts`：5 / 5 通过（打开/关闭与 ARIA 标题描述绑定、Portal 类名与 `data-sf-portal-theme` / `data-sf-accent` 镜像、`night-handheld` 无描述省略 `aria-describedby`、Escape 关闭与 `@close`、`closeOnBackdrop=false` 拦截、禁用按钮与焦点恢复）

### 2.4 `sync-consumer.mjs` 真实 3 模具 Monorepo 沙盒演练（`tests/v2-factory.test.mjs`）

在临时 Monorepo 目录（`apps/web/` 与 `apps/handheld/`）使用仓库真实 `SfButton` / `SfPanel` / `SfDialog` 与双风格 V2 皮肤执行全生命周期测试（9 / 9 通过）：
1. `--require-stable` 准确拦截当前 `Implemented` 状态的模具与双风格包；
2. `init --style pixel-art --components SfDialog --accent tomato --with-fonts` 自动展开 `internalDeps: ["SfButton"]`、写入 `requiredNpmDeps`（`vue` + `reka-ui`）、记录 `registrySha256` 且零绝对路径泄漏 → `verify --json` 通过；
3. 模拟篡改只读同步区的 `SfButton.vue` → `verify --json` 返回非零并精确报告篡改路径，`update` 拒绝覆盖；
4. 恢复文件后执行 `add --components SfPanel`、`diff`、`update` 与 `verify --json` 全部通过；
5. 同步验证 `night-handheld` 风格初始化（含 `styles/night-handheld/v2/skin.css`）与离线 `verify --json` 通过。

### 2.5 真实浏览器自动化核验（Orca 内置 Chromium 浏览器，直接加载离线 `file://.../dist-v2/workbench-standalone.html`）

> 核验过程发现并修复了 1 项真实浏览器缺陷：初版 `workbench/workbench.css` 在 `html, body` 上设置了 `font-size: 15px`，导致 `pixel-art` 基于 `rem` 的 `control-height-md (2.75rem)` 在真实浏览器中被缩放为 `41.25px`（低于 44px 红线）且像素破口缩放为 `3.75px`。移除 `html` 根字号覆盖并重新导出后，以下全部为修复后实测结果。

| 核验项 | 实测方式与观测结果 | 结论 |
| :--- | :--- | :--- |
| 离线零外链加载与控制台 | 通过 `file://` 直接打开 `dist-v2/workbench-standalone.html`：`performance.getEntriesByType('resource').length === 0`，交互与无描述精简弹窗开关期间 `window.error` / `unhandledrejection` / `console.error` / `console.warn` 均为 `0`，无描述弹窗 `aria-describedby === null` | **通过** |
| `SfButton` 命中区高度与双风格特征 | `pixel-art` Medium 按钮实测 `100 × 44px`（≥ 44px），`::after` `clip-path` 为精确 `4px` 12 顶点方形像素破口，`filter: drop-shadow(rgb(189, 197, 167) 3px 3px 0px)`；`night-handheld` Medium 按钮实测 `96 × 44px`（≥ 44px），`background: rgb(65, 70, 166)`，`box-shadow: rgb(201, 178, 215) 3px 3px 0px 0px` | **通过** |
| `pixel-art` `tomato` 强调隔离 | 切换 `tomato` 后 `--sf-color-accent` 变为 `#b64c39`，同时 `--sf-color-focus (#345f80)`、`--sf-color-timer (#4c657b)`、`--sf-color-progress (#577f78)` 保持不变 | **通过** |
| `SfDialog` Portal 主题穿透（双风格） | `pixel-art`（`tomato`）：打开后 Portal 挂于 `document.body`，具有 `data-sf-portal-theme="pixel-art"`、`data-sf-accent="tomato"`，主按钮 `::after` 背景色实测 `rgb(182, 76, 57)`，内容奶油底 `rgb(252, 250, 233)`；`night-handheld`：打开的 Portal 具有 `data-sf-portal-theme="night-handheld"`、`data-sf-accent=null`，弹窗边框实测 `12px solid rgb(38, 39, 70)`、奶油内屏 `rgb(255, 241, 212)`、钴蓝主按钮与淡紫硬阴影 | **通过** |
| `SfDialog` 焦点陷阱、Escape 与背景隔离 | 打开期间 `#app` 实测 `aria-hidden="true"`；真实键盘 `Tab` 5 次循环顺序为 `× → 输入框 → 取消 → 保存确认（自动跳过禁用按钮） → × → 输入框`（零逃逸至 BODY）；`Shift+Tab` 反向循环为 `× → 保存确认`；按真实 `Escape` 后弹窗关闭、`#app` 移除 `aria-hidden` 且 `document.activeElement` 精确返回对应触发按钮（双风格均已验证） | **通过** |
| `closeOnBackdrop=false` 遮罩拦截 | 取消勾选遮罩关闭开关后打开弹窗，通过 `orca mouse` 在遮罩坐标 `(20, 20)` 执行真实鼠标点击，弹窗保持开启（`dialogRemainsOpenAfterBackdropClick: true`），随后按 `Escape` 正常关闭 | **通过** |
| 桌面与 390px 窄屏布局（含 `long-zh` 压测） | 宿主浏览器视口 `1189 × 758` 下 `scrollWidth === innerWidth`（`overflowX: false`）；切换 `Desktop 1280px`（`frameRect = 1113px`）与 `Mobile 390px` + `long-zh` 超长中文压测（`frameWidth = 390px`，两套风格舞台 `clientWidth === scrollWidth === 386px`，`overflowX: false`）均无横向溢出 | **条件通过（见下方范围限制）** |
| 减弱动效过渡归零 | 实测已加载样式表中存在 3 条 `@media (prefers-reduced-motion: reduce)` 规则；开启检阅台 `reduced-motion` 预览态后，`pixel-art` 与 `night-handheld` 按钮 `getComputedStyle().transitionDuration` 均由 `0.1s` 归零为 `0s` | **部分核验（见下方范围限制）** |

#### 诚实范围限制与未完成项

1. **宿主浏览器窗口精确宽度限制**：Orca CLI 未提供调整嵌入式浏览器窗口外部像素宽度的命令，当前宿主视口为 `1189 × 758`；`1280px` 与 `390px` 验证通过检阅台视口容器自查（`390px` 精确受限无溢出）完成，**不代表真机手机触控或 1280px 独立桌面外窗实测**。
2. **OS/CDP 级 `prefers-reduced-motion` 仿真限制**：Orca CLI 未暴露 CDP `emulateMedia` 开关，本次验证了真实样式表中的 `@media (prefers-reduced-motion: reduce)` 规则注入与检阅台 `reduced-motion` 预览态归零，尚未在独立浏览器开发者工具或系统辅助功能设置下触发操作系统级媒体查询实测。
3. **人工视觉验收（硬门禁）尚未完成**：需用户使用桌面与手机浏览器直接打开 `dist-v2/workbench-standalone.html` 完成双风格、像素破口、`tomato` 强调与夜读掌机弹窗的最终视觉确认。

---

## 3. 归档截图证据

- [side-by-side-desktop.png](screenshots/v2-stage2/side-by-side-desktop.png)：双风格并排对照（`pixel-art` Meadow 4px 方形像素破口按钮 vs `night-handheld` 钴蓝淡紫投影按钮与受保护语义色条）
- [pixel-art-tomato-dialog.png](screenshots/v2-stage2/pixel-art-tomato-dialog.png)：`pixel-art` + `tomato` 强调下 Reka UI `SfDialog` 打开态（Portal 主题穿透、像素破口关闭键与番茄强调主按钮）
- [night-handheld-dialog.png](screenshots/v2-stage2/night-handheld-dialog.png)：`night-handheld` 下 Reka UI `SfDialog` 打开态（12px 深色掌机屏框 + 奶油内屏 + 玫瑰红焦点环 + 钴蓝/奶油双按钮）
- [mobile-390-long-zh.png](screenshots/v2-stage2/mobile-390-long-zh.png)：`Mobile 390px` 窄屏 + `long-zh` 超长中文压测零横向溢出截图
