# Frontend Style Factory V2 Stage 2 冒烟验证与三流派深度升级实证报告

- **日期**：2026-12-06
- **分支与基线**：`v2-factory`（在 Stage 2 初版 `adcb6b6b24bedfffafc8d4254ded98ae77661f84` 上完成 A + B 跨流派深度升级）
- **治理阶段对应**：V2 标准化组件工厂 Stage 2（对应既有 P04/P05/P08/P09 治理口径中的多流派模具验证、专属外壳扩展、离线检阅台与消费同步闭环；本阶段不覆盖或修改 V1 已发行资产）
- **当前生命周期声明（严格诚实，绝不自动晋升）**：
  - `core/components/` 3 件标杆模具（`SfButton` / `SfPanel` / `SfDialog`）：**`Implemented`**（零风格条件分支，本次改造 `.vue` 源码 `git diff` 为空）
  - `pixel-art`（Meadow + `tomato`）与 `night-handheld`（含 V2 专属外壳 `NightHandheldFrame`）：**`Implemented`**，`productionReady: false`
  - `soft-aura`（现代柔光 / 玻璃拟态对照皮肤）：**`Draft`**，`directionConfirmed: false`、`productionReady: false`（仅用于跨流派架构压测对照，未做业务方向人工确认）

---

## 1. Stage 2 升级交付清单

### 1.1 `core/components/` 3 件零分支标杆模具（源码零改动证明）

| 组件 ID | 引擎类型 | 目录与四件套 | 核心契约与 Anatomy | 当前状态 |
| :--- | :--- | :--- | :--- | :--- |
| `SfButton` | `native` | `core/components/SfButton/{SfButton.vue,SfButton.css,SfButton.spec.ts,meta.json}` | `variant: primary\|secondary\|quiet\|danger`、`size: small\|medium\|large`、`type`、`disabled`、`loading`、`@click`；钩子 `data-sf-component="button"`、`data-sf-part="root\|busy\|label"`、`data-sf-state="idle\|loading\|disabled"`；零 `if (style === ...)` 条件分支 | `Implemented` |
| `SfPanel` | `native` | `core/components/SfPanel/{SfPanel.vue,SfPanel.css,SfPanel.spec.ts,meta.json}` | `title`、`as: section\|article\|div`、`#default` / `#actions` / `#footer` 插槽、`useId()` 多根安全 `aria-labelledby`；钩子 `data-sf-component="panel"`、`data-sf-part="root\|header\|title\|actions\|body\|footer"` | `Implemented` |
| `SfDialog` | `reka-ui` | `core/components/SfDialog/{SfDialog.vue,SfDialog.css,SfDialog.spec.ts,meta.json}` | Reka UI `DialogRoot/Portal/Overlay/Content/Title/Description/Close` + 复用 `SfButton` 关闭键；Portal 挂载 `document.body` 时自动镜像 `.sf-theme`、`sf-theme-<id>`、`data-sf-portal-theme`、`data-sf-accent` 且零 `:root` 污染 | `Implemented` |

### 1.2 三流派跨材质 V2 皮肤 + 夜读掌机专属物理外壳扩展

1. **`pixel-art`（Meadow · 田园像素，`Implemented`）**：
   - 复古手账纸贴片流派：4px 方形像素破口按钮（双伪元素 `clip-path` + `drop-shadow` 硬投影）、奶油纸面与橄榄描边、`steps(2)` 离散动效，支持 `tomato` 业务强调且不污染受保护语义色。
2. **`night-handheld`（夜读掌机 · 实体硬件，`Implemented`，本次重做升级）**：
   - **V2 专属硬件外壳扩展 `NightHandheldFrame`**（`styles/night-handheld/v2/extensions/NightHandheldFrame/{NightHandheldFrame.vue,NightHandheldFrame.css,NightHandheldFrame.spec.ts,meta.json}`，`Implemented`）：100% 消费 V2 `--sf-*` / `--sf-shell-*` / `--sf-art-*` 令牌，呈现钴蓝不对称圆角机身（`12px 12px 55px 12px`）、顶部等宽铭牌 `POCKET COLOR` + 暖黄发光 `● ON`、12px `#262746` 深色液晶屏框与奶油液晶屏幕、底部等宽 `READ / SAVE` + 斜切拨键 + 暖黄/粉红双圆形装饰键（全部 `aria-hidden="true"`、`pointer-events: none`）；
   - **`SfButton`（3D 实体掌机键帽）**：4px 微圆角键帽 + 顶部内高光边 + 底部 4px 深靛实体键座厚度 + 淡紫环境投影，hover 轻抬 `-1px`，`:active` 实体下压 `3px` 且键座压扁至 `1px`；Secondary 为奶油凹刻钴蓝功能键，Danger 为告警红 3D 键帽，Quiet 为等宽硬件微标键；
   - **`SfPanel`（屏内液晶卡槽模块）**：淡紫硬件标题带 + `::before` 方形状态像素灯 + 正文区屏内凹槽阴影 + 虚线刻线底栏；
   - **`SfDialog`（掌机系统弹出卡带模态）**：12px 深色屏框外轮廓 + 外圈钴蓝细边呼应 + 顶部深色液晶系统标题带（亮奶油字 + 暖黄电源方灯）+ 奶油屏幕内容区 + 3D 实体按键底栏 + 玫瑰红焦点环。
3. **`soft-aura`（Soft Aura · 现代柔光，本次新增，`Draft` 实验对照皮肤）**：
   - 位于 `styles/soft-aura/v2/{style.json,tokens.json,tokens.css,skin.css,fonts.css,DESIGN.md,USAGE.md}`，`directionConfirmed: false`、`productionReady: false`；
   - 5 大反差维度（全部通过 75 项 L1 + 28 项 L2 Token 驱动，零硬编码）：
     - 冷灰白画布 `#f3f6fc` + 纯白浮层 `#ffffff` + 蔚蓝靛紫 `#3b4ef0` + `1px` 半透明细边 + 多层弥散环境光阴影；
     - `SfButton` `999px` 全胶囊 + 线性高光渐变 + 蔚蓝弥散柔光 + hover 上浮 `-1px` / active `scale(0.98)`；
     - `SfPanel` `20px` 大圆角卡片 + 淡雾蓝首尾层次；
     - `SfDialog` `24px` 大圆角磨砂玻璃卡片（`backdrop-filter: blur(16px)` + 顶部玻璃高光边）+ 遮罩 `backdrop-filter: blur(10px)`；
     - `cubic-bezier(0.22, 1, 0.36, 1)`（`160ms / 240ms`）弹性缓动（同样由 `build-tokens.mjs` 自动注入 `prefers-reduced-motion: reduce` 归零保护），另配可选 `coral` 业务强调（不污染焦点/计时/进度/错误色）。

### 1.3 三流派交互检阅台与单文件离线打包器

- 默认开启**三流派并排对照**（同屏对比 `pixel-art` / `night-handheld` 真实 `NightHandheldFrame` 机身 / `soft-aura (Draft)`），另提供双复古对照与 3 个单风格精检模式；
- 离线导出文件：`/Users/lomzxz/orca/workspaces/frontend-style-library/v2-factory/dist-v2/workbench-standalone.html`
- 文件大小：`1,176,589` bytes
- 文件 SHA-256：`da3fa4ebf0d3af598de52a1bf05862c211d1ff6afd75f0a67c36d8c62fac41ec`
- 离线自检：零外部 `<script src>`、零外部 `<link rel="stylesheet">`、零外部 `http(s)://` 或未内联 `.woff2`、内嵌 Base64 FusionPixel 字体与完整 `THIRD PARTY NOTICES`。

---

## 2. 分项验证证据（严格分离：构建 / 静态审计 / DOM 单测 / 消费同步 / 真实浏览器 / 人工验收）

### 2.1 V1 零回归与工程门禁

- `npm run check`：通过（V1 根 `registry.json`、`styles/pixel-art/tokens.*`、`reports/status.json` 零破坏）
- `npm test`：通过（52 / 52 Node 测试 + 43 / 43 Vitest DOM 测试 = **95 / 95 全部通过**，含新增 `NightHandheldFrame.spec.ts` 2 项）
- `npm run typecheck`（`vue-tsc --noEmit -p tsconfig.json`，`strict: true` + `strictTemplates: true`）：通过，0 错误
- `npm run check:lockfile`：通过（230 个锁定包校验通过）
- `git diff core/components/`：空（证实 3 件核心模具 `.vue` 源码未添加任何风格条件分支）

### 2.2 V2 数据驱动流水线与静态审计

- `npm run v2:tokens:check`：通过（3 套风格均完整满足 75 项 L1 语义契约，无漂移；`night-handheld` 139 键、`pixel-art` 90 键、`soft-aura` 103 键）
- `npm run v2:registry:check`：通过（`v2/registry.json` 与 `core/index.ts` 与盘面完全一致，含 3 件 Core 模具、1 件 `night-handheld` 专属扩展 `NightHandheldFrame`、3 套 V2 风格包）
- `npm run v2:audit`：通过，输出归档于 `reports/v2-factory-audit.json`
  - PostCSS Token 覆盖率：**276 / 276 = 100%**（覆盖 9 个 CSS 文件：`core/styles/*`、`core/components/*/*.css`、3 套风格 `skin.css` 及 `NightHandheldFrame.css`）
  - 业务隔离扫描：5 个代码文件（含 `NightHandheldFrame.vue`），**0 违禁**
  - Anatomy 契约与生命周期检查：4 / 4 通过（`SfButton` / `SfDialog` / `SfPanel` / `NightHandheldFrame`）
  - Registry SHA-256 校验：**24 / 24 通过**
  - 全风格 WCAG 对比度审计（支持 hex 与 `rgba()` 合成，涵盖 `pixel-art` + `tomato`、`night-handheld` 含深色屏框标题带、`soft-aura` + `coral`）：**全部通过，0 报错**
- `npm run v2:test`：9 / 9 通过（新增 3 风格注册、`NightHandheldFrame` 扩展同步、`soft-aura` `Draft` 阻断 `--require-stable` 及 `coral` 强调同步、`rgba()` 对比度解析校验）

### 2.3 DOM 单元测试（jsdom，明确不冒充真实浏览器）

- `core/components/SfButton/SfButton.spec.ts`：4 / 4 通过
- `core/components/SfPanel/SfPanel.spec.ts`：3 / 3 通过
- `core/components/SfDialog/SfDialog.spec.ts`：5 / 5 通过
- `styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.spec.ts`：2 / 2 通过（Anatomy 钩子、`aria-label`、顶部/底部装饰区 `aria-hidden="true"`、默认与自定义插槽/语义容器）

### 2.4 真实浏览器自动化核验（Orca 内置 Chromium 浏览器，直接加载离线 `file://.../dist-v2/workbench-standalone.html`）

> **真实浏览器发现并修复的 1 项缺陷**：初版 `NightHandheldFrame.css` 对装饰底栏使用了后代选择器 `[data-sf-component="night-handheld-frame"] [data-sf-part="footer"]`，导致嵌套在掌机屏幕内的 `SfPanel` 的 `[data-sf-part="footer"]` 被误施加 `pointer-events: none`。改为直接子代选择器 `>` 后重新导出并复测，实测 `NightHandheldFrame > [data-sf-part="footer"]` 为 `pointer-events: none`（不截取点击），而屏内 `SfPanel [data-sf-part="footer"]` 恢复为 `pointer-events: auto` 与虚线顶边。

| 核验项 | 实测方式与观测结果 | 结论 |
| :--- | :--- | :--- |
| 离线零外链加载与控制台 | 通过 `file://` 直接打开 `dist-v2/workbench-standalone.html`：`performance.getEntriesByType('resource').length === 0`，全流程交互 `window.error` / `unhandledrejection` 均为 `0` | **通过** |
| 三流派同屏物理形态与 ≥ 44px 命中区 | 宿主视口 `1469 × 722` 下三列并排（每列 `455px`，`scrollWidth === innerWidth === 1469`）：<br>• `pixel-art` Medium 按钮 `100 × 44px`，`::after` `clip-path` 为精确 `4px` 12 顶点方形破口，`filter: drop-shadow(rgb(189, 197, 167) 3px 3px 0px)`，`steps(2)`；<br>• `night-handheld` 包裹在真实 `NightHandheldFrame`（钴蓝 `rgb(85, 91, 189)`、`border-radius: 12px 12px 55px`）内，Medium 按钮 `96 × 44px`，`border-radius: 4px`，多层 3D 键帽 `box-shadow` 含顶部高光与 4px 深靛键座；<br>• `soft-aura` Medium 按钮 `96 × 44px`，`border-radius: 999px` 全胶囊，高光线性渐变 + 蔚蓝弥散柔光阴影，`transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1)`，`SfPanel` `border-radius: 20px` | **通过** |
| `soft-aura` `coral` 强调隔离 | 切换 `coral` 后 `--sf-color-accent` 变为 `#cc3f2c`，而 `--sf-color-focus (#6d28d9)`、`--sf-color-timer (#1e3a5f)`、`--sf-color-progress (#0e7490)` 保持锁定不变 | **通过** |
| 三流派 Reka UI `SfDialog` Portal 穿透与 Escape 恢复焦点 | • `pixel-art`：Portal 挂于 `BODY`、`data-sf-portal-theme="pixel-art"`、奶油底 + 4px 像素破口按钮，按真实 `Escape` 关闭并恢复焦点至 `pixel-art` 触发键；<br>• `night-handheld`：Portal `data-sf-portal-theme="night-handheld"`、`#app[aria-hidden="true"]`、12px 深色屏框 `rgb(38, 39, 70)` + 外圈钴蓝边 + 深色标题带亮奶油字 `rgb(255, 243, 217)`，按真实 `Escape` 关闭并恢复焦点至 `night-handheld` 触发键；<br>• `soft-aura`：Portal `data-sf-portal-theme="soft-aura"`、遮罩 `backdrop-filter: blur(10px)`、弹层 `border-radius: 24px` + `backdrop-filter: blur(16px)` + `999px` 胶囊按钮，按真实 `Escape` 关闭并恢复焦点至 `soft-aura` 触发键 | **通过** |
| 减弱动效过渡归零（三流派） | 开启检阅台 `reduced-motion` 预览态后，`pixel-art`、`night-handheld`、`soft-aura` 按钮 `getComputedStyle().transitionDuration` 均归零为 `0s` | **部分核验（见下方范围限制）** |
| 390px 窄屏 + `long-zh` 超长中文压测 | 切换 `Mobile 390px` + `long-zh` 稳态实测：`frameWidth === 390px`；三套风格舞台均无横向溢出（`pixel-art: 386===386`、`night-handheld: 386===386`、`soft-aura: 388===388`），掌机外壳内屏 `frameClient===frameScroll===350`、`screenClient===screenScroll===282` | **条件通过（见下方范围限制）** |

#### 诚实范围限制与未完成项

1. **宿主浏览器窗口尺寸限制**：Orca CLI 未提供调整嵌入式浏览器外窗宽度的接口，当前宿主视口为 `1469 × 722`；`Mobile 390px` 核验通过检阅台精确 390px 视口容器完成，**不替代真机手机触控与物理屏幕实测**。
2. **OS/CDP 级 `prefers-reduced-motion` 仿真限制**：本次核验了三套风格生成样式表中的 `@media (prefers-reduced-motion: reduce)` 注入与检阅台 `reduced-motion` 预览态归零，尚未触发操作系统级辅助功能媒体查询实测。
3. **人工视觉验收（硬门禁）**：见下方第 4 节 2026-12-07 人工视觉验收记录（Stage 2 放行进入 Stage 3 全量迁移；`soft-aura` 维持 `Draft` 实验对照定位，所有 V2 资产在全量迁移及发行复核完成前仍不自动晋升为 `Verified` / `Stable`）。

---

## 3. 归档截图证据

- [three-styles-comparison.png](screenshots/v2-stage2/three-styles-comparison.png)：三流派同屏并排对照（田园像素破口纸贴片 vs 夜读掌机钴蓝实体外壳与 3D 键帽 vs 现代柔光 `Draft` 大圆角胶囊与弥散光影）
- [night-handheld-hardware-frame.png](screenshots/v2-stage2/night-handheld-hardware-frame.png)：`night-handheld` 真实 `NightHandheldFrame` 硬件外壳细节（不对称 `55px` 机身转角、`READ / SAVE`、斜切拨键、暖黄/粉红双圆形装饰键、屏内液晶卡槽面板与专属扩展说明）
- [night-handheld-dialog-v2.png](screenshots/v2-stage2/night-handheld-dialog-v2.png)：`night-handheld` 升级版 Reka UI `SfDialog` 打开态（12px 深色屏框 + 外圈钴蓝边 + 深色液晶系统标题带亮奶油字 + 3D 立体键帽底栏）
- [soft-aura-dialog.png](screenshots/v2-stage2/soft-aura-dialog.png)：`soft-aura (Draft)` Reka UI `SfDialog` 打开态（`blur(10px)` 磨砂玻璃遮罩 + `24px` 大圆角半透明玻璃卡片 + 圆形磨砂关闭键 + 全胶囊发光按钮）
- [mobile-390-long-zh.png](screenshots/v2-stage2/mobile-390-long-zh.png)：`Mobile 390px` 窄屏 + `long-zh` 超长中文压测（含 `NightHandheldFrame` 内屏零横向溢出）

---

## 4. 人工视觉验收记录（2026-12-07 补录）

- **验收日期**：2026-12-07
- **验收原文**：`验收通过，继续进入 Stage 3 全量迁移既有组件`
- **对应验收制品**：`dist-v2/workbench-standalone.html`（Stage 2 离线单文件三流派检阅台）
- **制品 SHA-256**：`da3fa4ebf0d3af598de52a1bf05862c211d1ff6afd75f0a67c36d8c62fac41ec`
- **验收范围与治理边界**：
  - 确认 Stage 2 三流派架构冒烟（`SfButton` / `SfPanel` / `SfDialog` + `NightHandheldFrame`）视觉基线通过，放行进入 Stage 3 全量迁移既有剩余 7 件资产、硬件扩展归位、技能收口与全量离线检阅台建设；
  - `soft-aura` 仍明确保持 `Draft` 实验对照皮肤（`directionConfirmed: false`、`productionReady: false`）；
  - 本次确认仅覆盖 Stage 2 冒烟范围与进入 Stage 3 的前置闸门，不自动将任何 V2 资产或风格包晋升为 `Verified` 或 `Stable`。
