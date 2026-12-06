# Frontend Style Factory V2 标准化组件工厂架构图纸（冻结版）

- **文档状态**：冻结架构蓝图（Frozen Blueprint，含项目负责人对齐放行增补条款，用于 Stage 1–3 工程施工与人工评审）
- **基线锚点**：`v1.0.0`（Commit SHA：`c8197745e41fb054cc5ec3b92111fef8ae191498`，仓库版本 `0.4.1-engineering.1`）
- **开发分支**：`v2-factory`（独立工作树隔离演进，不触碰 V1 已发行主线）
- **适用范围**：Vue 3.5+ / TypeScript 5.9+（strict + strictTemplates）/ Vite 8+ / CSS Custom Properties 风格资产工厂

---

## 1. 建设目标、已拍板架构决策与 V1/V2 双线并行隔离机制

### 1.1 V1 资产基线与演进动因

截至 `v1.0.0`（`c8197745e41fb054cc5ec3b92111fef8ae191498`），仓库已通过人工视觉验收并发行两套 `Stable` 风格包（详见 `registry.json` 与 `reports/status.json`）：

- **`pixel-art`（Meadow 田园像素，`0.1.0`，`Stable`）**：10 件资产（`SfButton`、`SfPanel`、`SfInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTabs`、`SfDialog`、`SfTimerDisplay` 与已达 `Stable` 的 `SfDateInput`），1 项字体资产（`fusion-pixel-12-zh-hans`，OFL-1.1），支持 `data-sf-accent="tomato"` 业务强调覆盖，并完成番茄闹钟与学习任务管理器两类业务验收。
- **`night-handheld`（夜读掌机，`0.1.0`，`Stable`）**：2 件已达 `Verified` 的硬件壳组件（`NightHandheldFrame`、`NightMilestone`），在阅读与训练两套样板中通过复用与人工视觉验收。

在跨风格扩展与多业务消费过程中，V1 暴露出 5 类结构性瓶颈，直接驱动 V2 工厂化升级：

1. **骨架与皮肤耦合**：V1 的 10 件 `Sf*` 组件源码直接存放在 `styles/pixel-art/components/` 与 `blocks/` 下，新风格无法零代码继承通用组件。
2. **多风格 Token 命名割裂**：`pixel-art` 使用 `--sf-*` 前缀，而 `night-handheld` 独立使用 `--nh-*` 前缀且自带 `styles/night-handheld/generate-tokens.mjs`，不得不在 `styles/night-handheld/components.css` 中手工重写 `.sf-button` 与 `.sf-progress__bar`。
3. **工程流水线硬编码单风格**：`scripts/generate-tokens.mjs`、`scripts/audit-tokens.mjs` 与 `scripts/validate-data.mjs` 写死了 `styles/pixel-art`、`registry.styles[0]` 与固定对比度列表，无法驱动多风格自动校验。
4. **复杂浮层与键盘无障碍自研成本高**：V1 的 `SfDialog` 依赖原生 `<dialog>` 并手写 `wrapTab` 边界焦点循环（P05/P09 曾多次定位跨浏览器焦点与背景隔离问题）；未来扩展 Dropdown、Popover、Tooltip、Combobox、Drawer、Toast 若全部手写状态机，维护成本极高。
5. **消费侧同步与工作台能力受限**：V1 消费项目靠整目录手工复制风格文件，缺少受控增量拉取与本地防篡改锁文件；`apps/gallery/ComponentWorkbench.vue` 仅支持 `pixel-art` 单风格预览。

### 1.2 V2 核心建设目标

建立**“统一模具、多风格换皮、数据驱动流水线、源码级受控同步、全证据可追溯”**的标准化前端组件工厂：

- **一次造模具，全风格生效**：任意新风格只要实现统一 L1 语义 Token 契约，即可自动获得全套 `core/components` 通用组件，再按需在 `skin.css` 中强化风格特征。
- **渐进式资产沉淀**：既有 10 件 `Sf*` 资产分批迁入骨架层，新复杂控件仅在真实业务需要时按《Candidate 回流单》渐进写入，拒绝空造僵尸组件。
- **既有治理红线零退化**：完整保留 `AGENTS.md` 中的证据分离原则（构建 / DOM 测试 / 真实浏览器 / 截图 / 人工验收分开记录）、6 态生命周期门禁（`Draft → Candidate → Implemented → Verified → Stable → Deprecated`，绝不自动晋升）以及“视觉组件不承载业务状态/时钟/存储/奖励”的隔离铁律。

### 1.3 四项已拍板架构决策（冻结决议）

| 编号 | 决策主题 | 已拍板方案 | 架构边界与执行约束 |
| :--- | :--- | :--- | :--- |
| **ADR-1** | 复杂交互底座 | 引入 **Reka UI** 承接复杂交互与浮层控件（`Dialog`、`Tabs`、`Dropdown`、`Popover`、`Tooltip`、`Combobox`、`Drawer`、`Switch`、`Toast`）；基础语义控件（`Button`、`Panel`、`Input`、`DateInput`、`Checkbox`、`Select`、`Progress`、`Tag`、`Empty`、`TimerDisplay`）保持纯原生 HTML 语义实现 | Reka UI 仅作为 `core/components` 内部无头行为引擎，对外统一封装为受控 `Sf*` API 与 `data-sf-*` Anatomy 契约，不把上游底层原语直接暴露给业务页；上游 MIT 许可随单文件检阅台和消费同步包一并保留 |
| **ADR-2** | 业务消费方式 | **Registry 源码同步模式**（类 `shadcn-vue`）：通过受控 `registry.json` 与 `factory/sync-consumer.mjs` 按需将组件/风格源码、Token 与许可同步至业务项目只读目录 | 消费端生成 `style-lock.json` 记录源版本、依赖与文件级 SHA-256 指纹；支持按需初始化、增量追加、差异比对、防篡改校验与受控升级；消费端严禁直接修改只读区源码，缺失能力一律走回流单 |
| **ADR-3** | 多风格统一契约 | 将 `night-handheld` 纳入全厂统一 **L1 语义 Token 契约（`--sf-*`）**，自动继承全套 `core/components`；同时在 `styles/night-handheld/extensions/` 保留专属硬件壳 `NightHandheldFrame` 与 `NightMilestone` | 终结 `--nh-*` 平行体系（过渡期可通过编译选项输出只读旧别名）；所有风格共用 `.sf-theme` + `.sf-theme-<styleId>` 作用域容器，互不污染 `:root` |
| **ADR-4** | 视觉检阅台 | 将现有轻量自研单文件工作台升级为**多风格交互检阅台（`workbench/`）** | 支持一键切换风格、双风格并排对照、业务强调色、控件状态矩阵、桌面/移动视口；强制保留单文件离线 HTML 导出能力（内嵌 `.woff2` 字体与 `THIRD PARTY NOTICES`），用于电脑/手机双击人工验收 |

### 1.4 V1 / V2 双线并行隔离机制与升级策略

为保障已发行资产与现有业务零破坏，V1 与 V2 采用严格的双线隔离策略：

1. **基线冻结与分支隔离**
   - `v1.0.0`（`c8197745e41fb054cc5ec3b92111fef8ae191498`）作为 V1 只读发行基线永久保留；所有 V2 架构建设在独立分支与独立工作树 `v2-factory` 中推进。
   - 在 Stage 1 与 Stage 2 期间，仓库内既有 V1 目录（`styles/pixel-art/`、`styles/night-handheld/`、`scripts/`、`examples/pomodoro/`、`examples/task-manager/`、`apps/night-handheld-*`）保持可运行且不破坏既有的 `npm run check`、`npm test`、`npm run check:pomodoro`、`npm run check:library`。
   - **Stage 1–2 过渡隔离落点与 Stage 3 收口约定**：
     - 为确保 V1 既有 `styles/*/tokens.{json,css}`、根 `registry.json` 与 `reports/token-audit.json` 100% 零回归，Stage 1–2 期间各风格的 V2 配置文件与生成产物落盘在独立子目录 `styles/<id>/v2/style.json`、`styles/<id>/v2/tokens.json`、`styles/<id>/v2/tokens.css`（及 Stage 2 新增的 `styles/<id>/skin.css`），全厂 V2 资产总索引输出至 `v2/registry.json`，全厂自动化质检报告输出至 `reports/v2-factory-audit.json`。
     - `factory/` 流水线脚本自动发现 `styles/<id>/v2/style.json`（若不存在则回落至 `styles/<id>/style.json`），并支持通过 `--registry` 参数切换索引路径。
     - 待 Stage 3 完成全量资产迁移、跨项目复用与人工发行审批后，将 `styles/<id>/v2/*` 提升至 `styles/<id>/*` 并将 `v2/registry.json` 收口至仓库根 `registry.json`（`schemaVersion: 2`）。
2. **容器隔离允许同页共存**
   - V1 主题类为 `.sf-theme-meadow` / `.sf-theme-night-handheld`，V2 统一使用 `.sf-theme.sf-theme-<styleId>`（并兼容输出旧类名选择器）。所有样式严格限定在容器作用域内，禁止污染 `:root` 或全局 `button`/`input`，从而允许存量业务按页面模块渐进迁移。
3. **消费端升级策略**
   - **存量 V1 业务**：继续锁定 `v1.0.0`（`0.1.0`），不强制升级；待 V2 对应风格与组件经真实浏览器与人工视觉验收达到 `Stable` 后，再通过 `sync-consumer` 一次性切换到 `style-lock.json` 管控。
   - **新启动业务**：待 Stage 2/3 验收通过后，直接经由 `skills/style-consumer` + `factory/sync-consumer.mjs` 接入 V2。
   - **回退兜底**：任何 V2 组件未通过目标范围人工视觉验收前，不得覆盖或下架 V1 对应已验收文件。

---

## 2. V2 工厂四层目录架构与职责边界

V2 工厂在仓库根目录以**四层核心目录 + 技能联动区**组织，彻底分离“无皮肤骨架、风格皮肤、数据流水线、视觉检阅台、消费与建设规范”：

```text
frontend-style-library/
├── core/                                 # 【第 1 层】无皮肤通用骨架层（模具层）
│   ├── contracts/                        # 厂级强契约（唯一规范真源）
│   │   ├── token-schema.json             # 三层 Token 契约、类型、对比度对与覆盖禁令
│   │   ├── anatomy-schema.json           # data-sf-component / part / state 命名约束
│   │   └── registry-schema.json          # V2 registry.json 结构契约
│   ├── styles/                           # 容器内结构底样式（零品牌视觉）
│   │   ├── reset.css                     # .sf-theme 容器盒模型与表单字体继承
│   │   └── primitives.css                # 焦点环框架、sr-only、reduced-motion 兜底
│   ├── components/                       # 基础与复杂交互模具（一组件一目录）
│   │   ├── SfButton/                     # 原生语义件：.vue / .css / .spec.ts / meta.json
│   │   ├── SfPanel/
│   │   ├── SfDialog/                     # Reka UI 封装件：.vue / .css / .spec.ts / meta.json
│   │   └── ...                           # Stage 3 渐进迁入与新增件
│   ├── blocks/                           # 无皮肤通用展示组合块（纯展示，无业务逻辑）
│   │   └── SfTimerDisplay/               # .vue / .css / .spec.ts / meta.json
│   └── index.ts                          # 【自动生成】统一组件/类型导出入口
│
├── styles/                               # 【第 2 层】多风格皮肤层
│   ├── pixel-art/                        # 田园像素风格包（Meadow）
│   │   ├── style.json                    # 风格元数据、兼容别名、验收声明与对比度配置
│   │   ├── tokens.json                   # 【手写唯一真源】L1 + L2 + L3(art/shape) + businessThemes
│   │   ├── tokens.css                    # 【自动生成】严禁手改
│   │   ├── skin.css                      # 【手写】基于 data-sf-* 的像素破口/硬阴影特征皮肤
│   │   ├── fonts.css                     # 【手写】FusionPixel @font-face
│   │   ├── assets/                       # 授权生产素材及完整上游许可（OFL/LICENSES）
│   │   ├── assets-manifest.json          # 素材来源、授权与 SHA-256 清单
│   │   ├── extensions/                   # 本风格独有结构件（pixel-art 当前为空）
│   │   ├── candidates/                   # Candidate 回流单与生命周期留痕
│   │   ├── DESIGN.md                     # 设计规范
│   │   ├── USAGE.md                      # 消费与主题使用说明
│   │   └── CHANGELOG.md
│   └── night-handheld/                   # 夜读掌机风格包
│       ├── style.json
│       ├── tokens.json                   # 【手写唯一真源】接入 L1 统一契约 + L3(shell/art)
│       ├── tokens.css                    # 【自动生成】严禁手改
│       ├── skin.css                      # 【手写】钴蓝边框/淡紫投影/掌机屏内控件皮肤
│       ├── fonts.css
│       ├── assets-manifest.json
│       ├── extensions/                   # 硬件壳专属结构扩展件
│       │   ├── NightHandheldFrame/       # .vue / .css / .spec.ts / meta.json
│       │   └── NightMilestone/           # .vue / .css / .spec.ts / meta.json
│       ├── DESIGN.md
│       └── USAGE.md
│
├── factory/                              # 【第 3 层】数据驱动自动化流水线
│   ├── build-tokens.mjs                  # 多风格 tokens.json → tokens.css 编译与漂移检测
│   ├── build-registry.mjs                # 扫描 meta/style/assets → 产出 V2 registry.json
│   ├── audit-factory.mjs                 # 全风格 Schema / Token 覆盖 / 对比度 / 隔离 / 生命周期审计
│   ├── scaffold-component.mjs            # 标准模具目录脚手架生成器
│   ├── sync-consumer.mjs                 # 消费端按需源码同步与 style-lock.json 防篡改引擎
│   └── lib/                              # 共享引擎（schema、hash、postcss-audit、contrast、lifecycle）
│
├── workbench/                            # 【第 4 层】多风格交互检阅台
│   ├── index.html
│   ├── main.ts
│   ├── App.vue                           # 风格/强调色/状态/视口控制台 + 双风格对照
│   ├── panels/                           # ComponentSandbox / TokenInspector / SnippetPanel
│   ├── fixtures/                         # 业务无关交互演示驱动（如计时器演示）
│   └── export-standalone.mjs             # 单文件离线 HTML 打包器（内嵌字体与许可）
│
├── skills/                               # 【联动区】AI 与工程规范技能
│   ├── style-builder/                    # 适配 V2 模具协议、Token 契约与皮肤开发流程
│   └── style-consumer/                   # 适配 V2 Registry 同步、style-lock.json 与消费审计
│
├── registry.json                         # 【自动生成并受审】全厂资产总索引（V2 schemaVersion: 2）
├── references/                           # 研究参考隔离区（严禁直接进入生产素材）
├── examples/                             # 业务验证项目（pomodoro / task-manager 等）
└── reports/                              # 审计报告、生命周期评估与人工验收证据
```

### 2.1 三类文件边界与修改权限矩阵

| 区域分类 | 涵盖路径 | 谁可修改 | 变更校验机制 |
| :--- | :--- | :--- | :--- |
| **手写源文件（Authoritative Source）** | `core/contracts/*.json`、`core/components/*/*`、`core/blocks/*/*`、`core/styles/*.css`、`styles/*/style.json`、`styles/*/tokens.json`、`styles/*/skin.css`、`styles/*/fonts.css`、`styles/*/extensions/**`、`styles/*/*.md`、`factory/**`、`workbench/**`、`skills/**` | 工厂维护者 / `style-builder` 按变更流程编辑 | 必须通过 `audit-factory`、单测、`vue-tsc`；修改已验收 Token 或皮肤须走版本递增与人工复核 |
| **自动生成产物（Generated Artifacts）** | `styles/*/tokens.css`、`core/index.ts`、根 `registry.json`（文件哈希与索引段）、`reports/factory-audit.json`、`dist/workbench-standalone.html` | **严禁手工编辑**，仅由 `factory/` 与 `workbench/` 脚本生成 | CI 运行 `build-tokens --check` 与 `build-registry --check`，任何盘面手工修改立即报错 |
| **业务只读同步区（Consumer Vendor Zone）** | 消费项目内的 `src/vendor/style-factory/**`（同步来的 `core/`、`styles/<id>/`、`assets/`、`THIRD_PARTY_NOTICES.txt`）与 `style-lock.json` | 仅由 `factory/sync-consumer.mjs` 写入与更新，**消费端业务开发禁止编辑** | `sync-consumer verify` 逐文件核对 SHA-256；篡改即阻断升级与审计通过 |

---

## 3. 三层统一 Token 契约（`core/contracts/token-schema.json` 规范与真实映射表）

### 3.1 命名空间、作用域与 Portal 穿透规则

1. **统一前缀**：全厂所有 CSS 变量统一使用 `--sf-*` 前缀（不再新增 `--nh-*` 等分叉前缀）。
2. **分层命名规范**：
   - **L1 统一语义层**：`--sf-<category>-<role>`（例如 `--sf-color-surface`、`--sf-space-4`、`--sf-z-modal`）。所有风格**必须 100% 实现**，确保任意 `core/components` 无需修改即可换肤。
   - **L2 组件级覆写层**：`--sf-comp-<component>-<slot>-<prop>`（例如 `--sf-comp-button-bg`、`--sf-comp-dialog-max-width`）。组件 `.css` 始终采用带 L1 兜底的写法 `var(--sf-comp-button-bg, var(--sf-color-accent))`；风格未覆写时自动继承 L1。
   - **L3 风格扩展层**：仅允许 3 个受控扩展前缀，禁止泄漏到 `core/components/*.css`：
     - `--sf-art-*`：场景插画与精灵调色（如 `--sf-art-sky`、`--sf-art-night-moon`）。
     - `--sf-shell-*`：硬件壳体与装饰件专属几何/色值（如 `--sf-shell-bg`、`--sf-shell-radius`、`--sf-shell-switch-angle`）。
     - `--sf-shape-*`：异形裁切与像素破口参数（如 `--sf-shape-button-corner-cut`、`--sf-shape-button-corners`）。
3. **容器作用域与 Reka UI Portal 穿透规范**：
   - 主题变量挂载在 `:where(.sf-theme.sf-theme-<id>)`（同时兼容输出 V1 选择器如 `:where(.sf-theme-meadow)`、`:where(.sf-theme-night-handheld)`）以及 `[data-sf-portal-theme="<id>"]`。
   - **严禁写入 `:root`**。当 Reka UI 的 `Dialog`、`Popover`、`Dropdown`、`Tooltip`、`Toast` 通过 Portal 挂载到 `document.body` 时，骨架组件自动从最近的 `.sf-theme` 祖先节点读取 `data-sf-theme` 与 `data-sf-accent` 属性并镜像到 Portal 根容器，确保浮层内的全部 Token、皮肤规则与业务强调色完整生效且不污染宿主页面。

### 3.2 L1 必填语义 Token 契约全表（`core/contracts/token-schema.json`）

以下共 **75 个 L1 必填语义 Token**，按 12 大类别定义（Surface 5 / Text 3 / Border 4 / Shadow 5 / ZIndex 7 / Semantic 11 / Focus 4 / Typography 13 / Space 11 / ControlSize 4 / Radius 4 / Motion 4）；任何风格缺少任一键或类型不符，`factory/build-tokens.mjs` 与 `factory/audit-factory.mjs` 均会立即阻断。

| 类别 | L1 规范键名（不含 `--sf-`） | 值类型 | 语义职责与硬性约束 |
| :--- | :--- | :--- | :--- |
| **1. Surface** | `color-background` | `color` | 页面/画布外层底色 |
| | `color-surface` | `color` | 面板、卡片、掌机主屏幕底色 |
| | `color-surface-muted` | `color` | 次级表面、代码块、表头/Tab 选中底色 |
| | `color-surface-elevated` | `color` | 浮层、弹窗、下拉菜单表面色 |
| | `color-overlay` | `color` | 模态遮罩层半透明背景（Dialog / Drawer） |
| **2. Text** | `color-text` | `color` | 主正文与标题文本（与 background/surface 对比度 ≥ 4.5） |
| | `color-text-muted` | `color` | 辅助说明、占位符、次级元数据（与 surface 对比度 ≥ 4.5） |
| | `color-text-on-accent` | `color` | 实色强调按钮与徽章上的文字（与 accent 对比度 ≥ 4.5） |
| **3. Border** | `color-border` | `color` | 控件与面板主轮廓边框色 |
| | `color-border-subtle` | `color` | 内部分隔线、次级边框色 |
| | `border-width` | `dimension` | 主描边线宽（如 `0.125rem` / `2px`） |
| | `border-width-subtle` | `dimension` | 细分隔线宽（如 `1px` 或 `0.125rem`） |
| **4. Shadow** | `color-shadow` | `color` | 投影基准色 |
| | `shadow-offset` | `dimension` | 硬阴影偏移基数（如 `0.1875rem` / `3px`） |
| | `shadow-surface` | `shadow` | 面板/卡片标准投影 |
| | `shadow-elevated` | `shadow` | 浮层/弹窗/下拉投影 |
| | `shadow-control` | `shadow` | 主按钮/交互控件投影（可为 `none` 或硬阴影） |
| **5. ZIndex** | `z-base` | `number` | 常规文档流层级（默认 `0`） |
| | `z-sticky` | `number` | 吸顶栏/局部定位层级（默认 `100`） |
| | `z-dropdown` | `number` | Dropdown / Popover / Combobox 浮层（默认 `300`） |
| | `z-drawer` | `number` | Drawer / Sheet 侧栏层（默认 `400`） |
| | `z-modal` | `number` | Dialog 遮罩与模态层（默认 `500`） |
| | `z-toast` | `number` | Toast 轻提示层（默认 `600`） |
| | `z-tooltip` | `number` | Tooltip 最高提示层（默认 `700`） |
| **6. Semantic** | `color-accent` | `color` | 风格主操作强调色（允许被 `businessThemes` 覆盖） |
| | `color-accent-hover` | `color` | 主操作悬停态颜色（允许被 `businessThemes` 覆盖） |
| | `color-success` | `color` | 成功态语义色（不可仅靠颜色表达，须配文字） |
| | `color-warning` | `color` | 警告态语义色 |
| | `color-error` | `color` | 错误与危险操作语义色（禁止被业务主题改写） |
| | `color-error-hover` | `color` | 危险操作悬停色 |
| | `color-info` | `color` | 信息与中性状态语义色 |
| | `color-timer` | `color` | 独立倒计时数字色（**禁止被 `businessThemes` 覆盖**） |
| | `color-progress` | `color` | 独立进度填充色（**禁止被 `businessThemes` 覆盖**，与 track 对比度 ≥ 3.0） |
| | `color-progress-track` | `color` | 独立进度轨道底色（**禁止被 `businessThemes` 覆盖**） |
| | `opacity-disabled` | `number` | 禁用控件透明度（如 `0.55`） |
| **7. Focus** | `color-focus` | `color` | 键盘焦点环颜色，独立于 `color-accent`（禁止被业务主题覆盖） |
| | `focus-ring-width` | `dimension` | 焦点环描边宽度 |
| | `focus-ring-offset` | `dimension` | 焦点环外偏距离 |
| | `focus-ring` | `border` | 复合焦点环声明，如 `var(--sf-focus-ring-width) solid var(--sf-color-focus)` |
| **8. Typography** | `font-body` | `fontFamily` | 正文系统无衬线中文字体栈（禁止用像素字取代正文） |
| | `font-display` | `fontFamily` | 数字/短标题展示字体栈 |
| | `font-mono` | `fontFamily` | 代码/设备标识/技术元数据等宽字体栈 |
| | `font-size-xs` | `dimension` | 辅助标签/微小标注字号 |
| | `font-size-sm` | `dimension` | 按钮/表单标签/辅助说明字号 |
| | `font-size-body` | `dimension` | 正文默认字号 |
| | `font-size-title` | `dimension` | 面板与弹窗标题字号 |
| | `font-size-heading` | `dimension` | 页面大标题字号 |
| | `font-size-display` | `dimension` | 计时器/大号数据展示字号 |
| | `font-weight-normal` | `number` | 常规字重（如 `400`） |
| | `font-weight-strong` | `number` | 强调字重（如 `600` 或 `700`） |
| | `line-height-body` | `number` | 正文行高（如 `1.6`–`1.7`） |
| | `line-height-tight` | `number` | 标题与大数字紧凑行高（如 `1.2`–`1.3`） |
| **9. Space** | `space-unit` | `dimension` | 最小网格/按压偏移单位（如 `0.125rem` / `2px`） |
| | `space-1`, `space-2`, `space-3`, `space-4`, `space-5`, `space-6`, `space-8`, `space-10` | `dimension` | 8 档标准间距阶梯（逐键必填） |
| | `layout-max-width` | `dimension` | 主内容最大宽度 |
| | `layout-sidebar` | `dimension` | 侧栏基准宽度 |
| **10. ControlSize** | `control-height-sm` | `dimension` | 紧凑次要控件最小高度（如 `2.25rem` / `36px`） |
| | `control-height-md` | `dimension` | 标准交互控件最小高度（**硬性要求 ≥ `44px` / `2.75rem`**） |
| | `control-height-lg` | `dimension` | 大号强调控件最小高度（如 `3.25rem` / `52px`） |
| | `control-width-full` | `dimension` | 全宽控件基值（`100%`） |
| **11. Radius** | `radius-none` | `dimension` | 零圆角（`0`） |
| | `radius-control` | `dimension` | 控件结构圆角（像素风为 `0`，其他风格可自定义） |
| | `radius-panel` | `dimension` | 面板/弹窗结构圆角 |
| | `radius-pill` | `dimension` | 开关/标签胶囊圆角（像素风保持 `0` 或微圆角） |
| **12. Motion** | `motion-none` | `duration` | 零时长常量（强制 `0ms`） |
| | `motion-fast` | `duration` | 微交互（hover/active）时长 |
| | `motion-standard` | `duration` | 浮层显现/切换标准时长 |
| | `motion-easing` | `timingFunction` | 动效曲线（如 `steps(2, end)` 或 `ease-out`） |

#### `prefers-reduced-motion` 自动注入规则

`factory/build-tokens.mjs` 必须为每个风格自动生成以下媒体查询块，不允许依赖人工手写：

```css
@media (prefers-reduced-motion: reduce) {
  :where(.sf-theme.sf-theme-<id>),
  :where([data-sf-portal-theme="<id>"]) {
    --sf-motion-fast: var(--sf-motion-none);
    --sf-motion-standard: var(--sf-motion-none);
  }
  :where(.sf-theme.sf-theme-<id>) *,
  :where([data-sf-portal-theme="<id>"]) * {
    scroll-behavior: auto;
  }
}
```

### 3.3 `core/contracts/token-schema.json` 规范结构

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "schemaVersion": 2,
  "prefix": "--sf-",
  "allowedExtensionPrefixes": ["art-", "shell-", "shape-", "comp-"],
  "businessThemeForbiddenKeys": [
    "color-timer",
    "color-progress",
    "color-progress-track",
    "color-focus",
    "color-error",
    "color-error-hover",
    "color-text",
    "color-background",
    "color-surface"
  ],
  "requiredL1": {
    "color-background": { "type": "color", "group": "surface" },
    "color-surface": { "type": "color", "group": "surface" },
    "color-text": { "type": "color", "group": "text" },
    "control-height-md": { "type": "dimension", "group": "controlSize", "minPx": 44 },
    "motion-none": { "type": "duration", "group": "motion", "exact": "0ms" }
  },
  "defaultContrastPairs": [
    { "id": "body/background", "fg": "color-text", "bg": "color-background", "minRatio": 4.5 },
    { "id": "body/surface", "fg": "color-text", "bg": "color-surface", "minRatio": 4.5 },
    { "id": "muted/surface", "fg": "color-text-muted", "bg": "color-surface", "minRatio": 4.5 },
    { "id": "action/accent", "fg": "color-text-on-accent", "bg": "color-accent", "minRatio": 4.5 },
    { "id": "error/surface", "fg": "color-error", "bg": "color-surface", "minRatio": 4.5 },
    { "id": "timer/surface", "fg": "color-timer", "bg": "color-surface", "minRatio": 4.5 },
    { "id": "progress/track", "fg": "color-progress", "bg": "color-progress-track", "minRatio": 3.0 }
  ]
}
```

### 3.4 真实对照映射表 A：`styles/pixel-art/tokens.json` 全量无损归类

下表将现有 `styles/pixel-art/tokens.json`（71 个基础 Token + 10 个 `businessThemes.tomato` Token + 元数据）逐一归类到 V2 三层契约，保证 **Meadow 已验收视觉 100% 像素级无损保留**：

| V1 现有键（`styles/pixel-art/tokens.json`） | 当前值 | V2 层级 | V2 规范键（`--sf-*`） | 无损兼容与说明 |
| :--- | :--- | :--- | :--- | :--- |
| `color-background` / `color-surface` / `color-surface-muted` | `#f6f7ee` / `#fcfae9` / `#edf1df` | **L1** | 同名保留；新增 `color-surface-elevated: #fcfae9` | 原值不变；浮层默认复用面板奶油底 |
| `overlay-background` | `#18211299` | **L1** | `color-overlay` | 生成器输出旧别名 `--sf-overlay-background: var(--sf-color-overlay)` |
| `color-text` / `color-muted` / `color-on-accent` | `#35472f` / `#687456` / `#fff6df` | **L1** | `color-text` / `color-text-muted` / `color-text-on-accent` | 输出兼容别名 `--sf-color-muted`、`--sf-color-on-accent` |
| `color-border` / `color-border-subtle` / `border-width` | `#8a926c` / `#d4dac5` / `0.125rem` | **L1** | 同名保留；新增 `border-width-subtle: 0.125rem` | 保持 Meadow 2px 硬朗描边风格 |
| `color-accent` / `color-accent-hover` | `#426240` / `#354f33` | **L1** | 同名保留 | 默认通用田园绿；仅 `[data-sf-accent="tomato"]` 时改为 `#b64c39` / `#943d2e` |
| `color-focus` / `focus-ring` | `#345f80` / `var(--sf-border-width) solid var(--sf-color-focus)` | **L1** | 同名保留；补齐 `focus-ring-width: 0.125rem`、`focus-ring-offset: 0.125rem` | 焦点色独立于强调色，禁止被 `tomato` 覆盖 |
| `color-success` / `color-warning` / `color-error` | `#426240` / `#855611` / `#a43c30` | **L1** | 同名保留；新增 `color-error-hover: #883026`、`color-info: #4c657b` | 状态色语义完整 |
| `color-timer` / `color-progress` / `color-progress-track` | `#4c657b` / `#577f78` / `#e1e9e4` | **L1** | **同名保留** | 写入 `businessThemeForbiddenKeys`，**彻底锁死蓝灰倒计时与青绿进度，切换番茄主题绝不染红** |
| `color-shadow` / `shadow-offset` / `shadow-hard` | `#bdc5a7` / `0.1875rem` / `var(--sf-shadow-offset) var(--sf-shadow-offset) var(--sf-color-shadow)` | **L1** | `color-shadow` / `shadow-offset` / `shadow-surface`；新增 `shadow-elevated` 与 `shadow-control: none` | 保留旧别名 `--sf-shadow-hard`；像素按钮阴影走 L2 `drop-shadow` filter 以贴合破口轮廓 |
| `font-body` / `font-display` | 系统中文字体栈 / `FusionPixel, ui-monospace, monospace` | **L1** | 同名保留；新增 `font-mono: ui-monospace, monospace` | 正文继续强制使用系统无衬线字体 |
| `font-size-xs` / `sm` / `body` / `title` / `heading` | `0.8125rem` / `0.875rem` / `1rem` / `1.25rem` / `1.75rem` | **L1** | 同名保留 | 全部维持 V1 已验收字号阶梯 |
| `font-size-timer` | `3.75rem` | **L1 + L2** | L1 `font-size-display: 3.75rem`；L2 `comp-timer-font-size: var(--sf-font-size-display)` | 保留旧别名 `--sf-font-size-timer`（12px 像素字格 5 倍整数倍） |
| `font-weight-normal` / `strong` / `line-height-body` / `tight` | `400` / `600` / `1.7` / `1.3` | **L1** | 同名保留 | 原值不变 |
| `space-pixel` / `space-1`..`space-10` | `0.125rem` / `0.25rem`..`2.5rem` | **L1** | `space-unit`（原 `space-pixel`）+ `space-1`..`space-10` | 保留旧别名 `--sf-space-pixel` |
| `layout-max-width` / `layout-sidebar` | `72rem` / `15rem` | **L1** | 同名保留 | 原值不变 |
| `radius-none` / `radius-panel` | `0` / `0.25rem` | **L1** | 同名保留；新增 `radius-control: 0`、`radius-pill: 0` | 面板保持 4px 结构圆角，输入框与像素按钮零圆角 |
| `control-height` / `small` / `large` / `control-width` | `2.75rem` / `2.25rem` / `3.25rem` / `100%` | **L1** | `control-height-md` / `sm` / `lg` / `control-width-full` | 保留旧别名 `--sf-control-height*`、`--sf-control-width` |
| `opacity-disabled` | `0.55` | **L1** | 同名保留 | 原值不变 |
| `motion-fast` / `standard` / `none` / `easing` | `100ms` / `160ms` / `0ms` / `steps(2, end)` | **L1** | 同名保留 | 保持像素风离散阶梯动效与 reduced-motion 自动归零 |
| *（V1 缺失）* `z-base`..`z-tooltip` | — | **L1** | `0 / 100 / 300 / 400 / 500 / 600 / 700` | 支撑 Reka UI 浮层共存层级 |
| `button-background` / `hover` / `border` / `text` / `shadow` | 引用 `--sf-color-accent` 等与 `drop-shadow(...)` | **L2** | `comp-button-bg` / `bg-hover` / `border` / `text` / `shadow-filter` | 保留 `--sf-button-*` 兼容别名；`drop-shadow` 保证像素破口外轮廓投影不失真 |
| `button-corner-cut` / `shape-button-corners` | `0.25rem` / 12 顶点 `polygon(...)` | **L3** | `shape-button-corner-cut` / `shape-button-corners` | **核心特征保留**：仅在 `styles/pixel-art/skin.css` 的按钮伪元素 `::before`/`::after` 使用，裁切视觉层而不裁切点击热区与外部焦点环 |
| `art-sky` / `cloud` / `hill-far` / `ground` / `soil` / `outline` / `leaf` | Meadow 田园 7 色 | **L3** | 同名保留（`art-*` 命名空间） | 供田园场景 SVG/插画使用，不进入 `core/components` |
| `businessThemes.tomato`（10 键） | `color-accent: #b64c39`、`color-accent-hover: #943d2e` + 8 个 `art-fruit*` / `art-leaf-light` / `art-window` / `art-door` / `art-stem` | **L1 覆盖 + L3** | `[data-sf-accent="tomato"]` 仅覆写 L1 强调 2 键与 L3 场景 8 键 | 严格符合 `DESIGN.md`：只影响行动强调与番茄场景，绝不染红计时与进度 |
| `breakpoints.compact` / `art` 元数据 | `48rem` / 16px 精灵、240×96 场景、左上光 | **Meta** | 保留在 `tokens.json` 顶层元数据段 | 供 `DESIGN.md` 与检阅台响应式断点读取 |

### 3.5 真实对照映射表 B：`styles/night-handheld/tokens.json` 全量归类与统一契约补齐

下表将 `styles/night-handheld/tokens.json`（57 个现有 `--nh-*` Token）全部映射到 V2 统一 `--sf-*` 契约，并明确标注为接入全套 `core/components` 所需补齐的 L1 语义键：

| V1 现有键（`--nh-*`） | 当前值 | V2 层级 | V2 规范键（`--sf-*`） | 映射与无损兼容说明 |
| :--- | :--- | :--- | :--- | :--- |
| `page` | `#f1f2e9` | **L1** | `color-background` | 外层展示页面底色，与 V1 完全一致 |
| `paper` | `#fff1d4` | **L1** | `color-surface` & `color-surface-elevated` | 奶油掌机屏幕主底色，弹窗与面板自然延续奶油屏质感 |
| `milestone-bg` | `#ebddf2` | **L1** | `color-surface-muted`（同时保留 L3 `shell-milestone-bg`） | 淡紫次级表面，用作次级区域/Tab 选中底色，风格高度一致 |
| `ink` / `muted` / `action-label` | `#292344` / `#5c4d6e` / `#ffffff` | **L1** | `color-text` / `color-text-muted` / `color-text-on-accent` | 保持夜读高可读深紫墨色正文与柔和次级文字 |
| `milestone-border` / `page-divider` | `#80709f` / `#d2d7c9` | **L1** | `color-border` / `color-border-subtle` | 屏内组件轮廓沿用 `#80709f` 淡紫边，分隔线沿用 `#d2d7c9` |
| `border-strong` / `border-fine` | `2px` / `1px` | **L1** | `border-width` / `border-width-subtle` | 原值不变 |
| `action` | `#4146a6` | **L1** | `color-accent`（补齐 `color-accent-hover: #323688`） | 钴蓝主操作色；悬停加深色需在 Stage 2 检阅台视觉确认 |
| `focus` | `#a63e54` | **L1** | `color-focus`；`focus-ring-width: 2px`、`focus-ring-offset: 2px` | 延续玫瑰红焦点环，独立于钴蓝强调色 |
| `progress-fill` / `progress-track` | `#b34a12` / `#e8dbbe` | **L1** | `color-progress` / `color-progress-track` | 延续夜读掌机橘色进度条与暖米轨道 |
| `action-shadow` | `3px 3px 0 #c9b2d7` | **L1** | `shadow-control`（拆出 `color-shadow: #c9b2d7`、`shadow-offset: 3px`） | 主按钮保留 V1 已验收的 3px 淡紫硬阴影 |
| `font` / `font-mono` | 系统字体栈 / `ui-monospace, monospace` | **L1** | `font-body` / `font-mono`；`font-display` 沿用 `font-body` | 遵守 `night-handheld/DESIGN.md`：中文标题和正文均用系统字体，等宽字只用于机身装饰 |
| `line` | `1.6` | **L1** | `line-height-body`（补齐 `line-height-tight: 1.25`） | 原值不变 |
| `small` / `text` / `symbol` / `title` | `11px` / `12px` / `19px` / `clamp(24px, 4vw, 30px)` | **L1 + L3** | L1 `font-size-xs: 12px`、`sm: 13px`、`body: 14px`、`title: 19px`、`heading: clamp(24px, 4vw, 30px)`、`display: 2.5rem`；L3 保留 `shell-micro: 9px`、`shell-text: 12px`、`shell-small: 11px` | 既保障通用业务表单/正文可读性，又不改变 `NightHandheldFrame` 与 `NightMilestone` 内原有精确字号 |
| `space-1`..`space-5` | `8px / 12px / 14px / 16px / 26px` | **L1 + L3** | L1 按 4px/8px 通用阶梯映射，并在 L3 保留 `shell-gap-lg: 26px` 等硬件壳专用间距 | 硬件壳比例丝毫不走样 |
| `target` | `44px` | **L1** | `control-height-md: 44px`（补齐 `sm: 36px`、`lg: 52px`、`control-width-full: 100%`） | 严格守住 ≥44px 触控热区 |
| `progress-edge` / `progress-size` | `#806fa0` / `14px` | **L2** | `comp-progress-border: #806fa0`、`comp-progress-height: 14px`、`comp-progress-padding: 2px` | 完整保留夜读掌机“2px 内边距夹心轨道”的标志性进度条质感 |
| `shell` / `shell-edge` / `shell-label` / `bezel` / `bezel-width` / `shell-radius` / `shell-padding` / `screen-padding` / `shell-shadow` / `screen-shadow` / `frame-max` / `switch-width` / `switch-radius` / `switch-angle` / `micro` / `tracking` / `milestone-icon` / `milestone-edge` / `page-header-padding` | 掌机外壳与装饰键全套 19 键 | **L3** | 归入 `--sf-shell-*` 命名空间（如 `--sf-shell-bg`、`--sf-shell-bezel`、`--sf-shell-radius: 12px 12px 55px 12px`、`--sf-shell-frame-max: 470px`） | **仅由 `styles/night-handheld/extensions/` 消费**，保持 470px 机身、斜切装饰键、POCKET COLOR 与内嵌粉紫屏影 100% 原样 |
| `night-bg` / `night-hills` / `night-star` / `night-moon` / `night-building` / `night-roof` / `night-window` / `night-scene-edge` | 夜景插画 8 色 | **L3** | 归入 `--sf-art-night-*` 命名空间 | 供掌机屏幕内夜景插画区使用 |
| *（新增补齐以接入全套通用组件）* `color-overlay` / `color-success` / `color-warning` / `color-error` / `color-error-hover` / `color-info` / `color-timer` / `opacity-disabled` / `radius-*` / `shadow-surface` / `shadow-elevated` / `z-*` / `motion-*` | 建议初始提案：`color-overlay: #1a162b99`、`color-success: #2f6b55`、`color-warning: #8f5314`、`color-error: #a63248`、`color-error-hover: #872639`、`color-info: #4146a6`、`color-timer: #292344`、`opacity-disabled: 0.55`、`radius-control: 0`、`radius-panel: 4px`、`radius-pill: 4px`、`motion-fast: 100ms`、`motion-standard: 160ms`、`motion-easing: steps(2, end)` | **L1（待验收提案）** | 标准 L1 键名 | **治理说明**：此组为 Stage 1/2 接入全套 `core/components` 的工程初始值，须经 WCAG 对比度审计与 Stage 2 多风格检阅台人工视觉验收后才可定稿，不视为 V1 已验收内容 |

> **V1 旧前缀过渡策略**：在 `styles/night-handheld/style.json` 中声明 `"legacyPrefix": "--nh-"` 映射表时，`build-tokens.mjs` 可在 `tokens.css` 尾部输出只读转发别名（如 `--nh-paper: var(--sf-color-surface);`），确保 V1 存量应用过渡期零破坏，待全部迁入 V2 后再按版本废弃移除。

---

## 4. 组件“模具协议”与渐进写入规范

### 4.1 单件目录规范

每一件进入 `core/components/`、`core/blocks/` 或 `styles/<id>/extensions/` 的资产，必须采用统一的**一组件一目录**四件套结构：

```text
core/components/<SfName>/
├── <SfName>.vue       # 骨架模板 + 严格 TypeScript Props/Slots/Emits + 交互逻辑/Reka 封装
├── <SfName>.css       # 骨架级结构样式（仅使用 L1 + var(--sf-comp-*, L1) 变量，零皮肤特征）
├── <SfName>.spec.ts   # Vitest + @vue/test-utils 单元测试（契约/ARIA/键盘/禁用/错误态）
└── meta.json          # 单件契约清单（Anatomy、引擎类型、依赖、版本、生命周期与证据引用）
```

`meta.json` 最小必备字段示例：

```json
{
  "schemaVersion": 2,
  "id": "SfDialog",
  "name": "Dialog",
  "layer": "components",
  "engine": "reka-ui",
  "version": "2.0.0-draft.1",
  "status": "Draft",
  "description": "模态对话框，基于 Reka UI 提供焦点陷阱、背景隔离、Escape 关闭与焦点恢复。",
  "anatomy": {
    "component": "dialog",
    "parts": ["overlay", "content", "header", "title", "description", "body", "footer", "close"],
    "states": ["open", "closed"]
  },
  "internalDeps": ["SfButton"],
  "npmDeps": { "reka-ui": "^2.2.0" },
  "files": ["SfDialog.vue", "SfDialog.css", "SfDialog.spec.ts", "meta.json"],
  "evidence": {}
}
```

### 4.2 Anatomy 契约（`data-sf-*` 稳定样式钩子）

所有骨架组件禁止把皮肤样式绑死在易变的内部 BEM 类名上，统一通过 5 个标准化 `data-*` 属性向 `styles/*/skin.css` 开放稳定接口：

- `data-sf-component="<kebab-name>"`：组件根标识（如 `button`、`panel`、`dialog`）。
- `data-sf-part="<part-name>"`：解剖部件标识（如 `root`、`header`、`title`、`body`、`footer`、`overlay`、`content`、`close`、`busy`）。
- `data-sf-state="<state>"`：交互或业务无关展示态（如 `idle`、`loading`、`disabled`、`invalid`、`open`、`closed`、`checked`、`indeterminate`、`active`）。
- `data-sf-variant="<variant>"`：视觉变体（如 `primary`、`secondary`、`quiet`、`danger`）。
- `data-sf-size="<size>"`：尺寸档位（`small`、`medium`、`large`）。

#### 实例 1：纯原生模具 `SfButton` 在两套皮肤下的呈现

**同一份 `core/components/SfButton/SfButton.vue`（骨架层，零风格分支）**：

```vue
<template>
  <button
    class="sf-button"
    data-sf-component="button"
    data-sf-part="root"
    :data-sf-variant="variant"
    :data-sf-size="size"
    :data-sf-state="loading ? 'loading' : disabled ? 'disabled' : 'idle'"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    @click="!disabled && !loading && emit('click', $event)"
  >
    <span v-if="loading" data-sf-part="busy" aria-hidden="true">…</span>
    <span data-sf-part="label"><slot /></span>
  </button>
</template>
```

**两套风格分别通过 `skin.css` 注入截然不同的质感**：

- **`styles/pixel-art/skin.css`（田园像素）**：
  - 匹配 `:where(.sf-theme-pixel-art) [data-sf-component="button"][data-sf-part="root"]`：主元素保持 `background: transparent; border-color: transparent; filter: var(--sf-comp-button-shadow-filter)`，通过 `::before`（边框层）与 `::after`（填充层）应用 `clip-path: var(--sf-shape-button-corners)` 实现 **4px 方形像素破口**；`:active` 时 `transform: translate(var(--sf-space-unit), var(--sf-space-unit)); filter: none`，完美继承 V1 已验收手感与完整点击热区。
- **`styles/night-handheld/skin.css`（夜读掌机）**：
  - 匹配 `:where(.sf-theme-night-handheld) [data-sf-component="button"][data-sf-part="root"]`：不使用破口裁切，直接采用 `border: var(--sf-border-width) solid var(--sf-color-accent)`、主按钮 `box-shadow: var(--sf-shadow-control)`（3px 淡紫硬阴影 `3px 3px 0 #c9b2d7`）、次按钮 `background: var(--sf-color-surface); color: var(--sf-color-accent)`（奶油底钴蓝字），与掌机屏幕浑然一体。

#### 实例 2：Reka UI 封装模具 `SfDialog` 在两套皮肤下的呈现

**同一份 `core/components/SfDialog/SfDialog.vue`（基于 Reka UI，对外保持 V1 简洁 API）**：

- 内部组合 Reka UI `DialogRoot`、`DialogPortal`、`DialogOverlay`、`DialogContent`、`DialogTitle`、`DialogDescription`、`DialogClose`。
- 对外保持简洁受控契约：`v-model:open`、`title`、`description`、`closeLabel`、`closeOnBackdrop`、`#default`、`#footer`、`@close`，不要求业务侧手写 7 个 Reka 子标签。
- Portal 自动探测触发环境所属的 `.sf-theme` 容器并读取 `data-sf-theme` / `data-sf-accent`，将其写入 Portal 根包装器 `<div :class="portalThemeClass" :data-sf-portal-theme="themeId" :data-sf-accent="accent">`，确保挂载到 `body` 后全部 Token 与 `skin.css` 准确命中。
- 部件钩子固定输出：`data-sf-component="dialog"` 配合 `data-sf-part="overlay" | "content" | "header" | "title" | "description" | "body" | "footer" | "close"`，并同步 Reka UI `data-state` 至 `data-sf-state="open|closed"`。
- **双风格呈现**：
  - 在 `pixel-art` 下呈现为 4px 圆角奶油面板 + 2px 橄榄边框 + 3px 橄榄硬阴影 + 像素破口关闭按钮；
  - 在 `night-handheld` 下通过 `styles/night-handheld/skin.css` 呈现为深色掌机屏框感外边（`--sf-shell-bezel` / `--sf-color-border`）+ 奶油屏幕内壁 + 玫瑰红焦点环 + 钴蓝/奶油双按钮底栏。

### 4.3 原生语义件 vs Reka UI 封装件边界清单

| 引擎类型 | 控件清单 | 选型依据与核心约束 |
| :--- | :--- | :--- |
| **纯原生 HTML 语义件（零第三方运行时依赖）** | **Stage 2/3 既有迁入**：`SfButton`、`SfPanel`、`SfInput`、`SfDateInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTimerDisplay`（block）<br>**后续按需新增**：`SfTag`、`SfEmpty`、`SfTextarea`、`SfRadioGroup` | 浏览器原生具备完整表单提交、键盘、读屏与移动端软键盘/原生日期选择器体验（如 `SfDateInput` 已在 iQOO 13 真机验收通过），绝不为简单控件引入额外封装负担 |
| **Reka UI 无头封装件（`reka-ui`）** | **Stage 2 首批**：`SfDialog`<br>**Stage 3 升级**：`SfTabs`<br>**后续按需新增**：`SfDropdown`、`SfPopover`、`SfTooltip`、`SfCombobox`、`SfDrawer`、`SfSwitch`、`SfToast` | 涉及焦点陷阱、Portal 定位避让、嵌套浮层层级管理、键盘 roving tabindex、复合 ARIA 规范；交由 Reka UI 承接行为状态机，工厂聚焦视觉皮肤、Token 与跨风格一致性 |
| **风格专属结构扩展件（`styles/<id>/extensions/`）** | `night-handheld`：`NightHandheldFrame`、`NightMilestone` | 强绑定特定视觉隐喻（如掌机硬件外壳与装饰键），不强行塞入 `core/` 污染其他风格，但仍须遵守 L1/L3 Token 与四件套目录规范 |

### 4.4 业务隔离红线

所有 `core/` 与 `styles/` 中的源码（包含组件、组合块与扩展件）必须严格遵守以下红线，并由 `factory/audit-factory.mjs` 静态拦截：

1. **禁止业务状态与存储**：不得调用 `localStorage`、`sessionStorage`、`indexedDB`、Cookie 或网络请求（`fetch`、`XMLHttpRequest`、`WebSocket`）。
2. **禁止业务时钟与奖励**：不得内置 `setInterval` 倒计时驱动（如 `SfTimerDisplay` 仅接收 `remainingSeconds` / `running` 并触发 `start` / `pause` / `reset` 事件）、不得写死番茄经济、等级、连胜或积分文案。
3. **禁止业务硬编码文案**：组件内仅允许通用无障碍默认标签（如 `closeLabel = '关闭'`），且全部支持通过 Props 覆盖。
4. **多根安全**：含唯一 ID 生成的组件统一使用 Vue `useId()`，支持宿主配置 `app.config.idPrefix` 避免同页多应用 ID 冲突。

### 4.5 控件入库 DoD、生命周期门禁与《Candidate 回流单》闭环

V2 沿用并升级 `scripts/asset-lifecycle.mjs`（迁移至 `factory/lib/lifecycle.mjs`）的 6 态严格门禁，**任何自动化脚本通过都不会自动将资产晋升为 `Verified` 或 `Stable`**：

| 目标状态 | 准入 DoD 与必需 `passed` 证据键 | 允许的来源状态 |
| :--- | :--- | :--- |
| **`Draft`** | 通过 `scaffold-component.mjs` 创建，仅作为开发草稿，不面向消费端开放 | 初始态 |
| **`Candidate`** | 存在真实业务缺失来源，提交 `candidates/<id>.json` 回流单；必需证据：`origin`、`reuseRationale`、`duplicateAudit` | `Draft` |
| **`Implemented`** | 四件套齐全、通过 `vue-tsc`、`vitest` 单测、Token 审计 100% 与多风格检阅台可交互预览；必需证据：`source`、`api`、`independentPreview`、`licenseAudit` | `Candidate` |
| **`Verified`** | 在真实桌面/移动浏览器完成冻结交互场景（键盘/焦点/减少动效/长中文/空态/错误态）并获得用户范围化人工视觉验收；必需证据：`interactionTests`、`tokenAudit`、`visualAudit`、`humanAcceptance`（且零 blocking issue） | `Implemented` |
| **`Stable`** | 完成至少两类不同业务跨项目复用验证、源码 SHA-256 锁定、版本兼容确认与正式发行人工审批；必需证据：`crossProjectReuse`、`compatibility`、`releaseAcceptance`（且零 blocking issue） | `Verified` |
| **`Deprecated`** | 记录废弃原因与替代/迁移指引，保留旧版本可供历史业务追溯；必需证据：`deprecationReason`、`replacementOrMigration` | 任意活跃态 |

#### 《Candidate 回流单》渐进写入闭环

借鉴 V1 中 `SfDateInput` 从学习任务管理器回流至 `Stable` 的已验证路径（见 `styles/pixel-art/candidates/date-input.json`）：

1. **需求触发**：业务项目在 `consumption-plan.json` 的 `missingCapabilities[]` 登记现有组件无法满足的通用能力（说明为何现有组件不适用）。
2. **提交回流单**：在仓库创建候选记录，先审重（`duplicateAudit`）再评估是否归属通用模具（`core/`）还是风格扩展（`styles/<id>/extensions/`），纯业务块留在业务项目不强行入库。
3. **去耦实现**：用 `scaffold-component.mjs` 创建模具，补齐原生/Reka 实现、单测与所有活跃风格的 `skin.css` 适配。
4. **双验证晋升**：先通过自动化审计与多风格离线检阅台人工验收晋升 `Verified`，再在第二类业务完成复用与真机触控验证后晋升 `Stable`。

---

## 5. Registry 源码同步协议与消费端契约

### 5.1 V2 `registry.json` 结构设计（`schemaVersion: 2`）

V2 `registry.json` 由 `factory/build-registry.mjs` 汇总各目录 `meta.json`、`style.json`、`assets-manifest.json` 及受控人工验收记录自动生成，完整描述**模具层、皮肤层、扩展件、素材许可与文件级 SHA-256 指纹**：

```json
{
  "schemaVersion": 2,
  "factoryVersion": "2.0.0-alpha.1",
  "updatedAt": "2026-12-06",
  "lifecycle": ["Draft", "Candidate", "Implemented", "Verified", "Stable", "Deprecated"],
  "runtimeContract": {
    "vue": "^3.5.0",
    "reka-ui": "^2.2.0"
  },
  "core": {
    "styles": [
      { "path": "core/styles/reset.css", "sha256": "<hex>" },
      { "path": "core/styles/primitives.css", "sha256": "<hex>" }
    ],
    "components": [
      {
        "id": "SfButton",
        "layer": "components",
        "engine": "native",
        "version": "2.0.0-draft.1",
        "status": "Implemented",
        "internalDeps": [],
        "npmDeps": {},
        "files": [
          { "path": "core/components/SfButton/SfButton.vue", "role": "component", "sha256": "<hex>" },
          { "path": "core/components/SfButton/SfButton.css", "role": "style", "sha256": "<hex>" },
          { "path": "core/components/SfButton/meta.json", "role": "meta", "sha256": "<hex>" }
        ],
        "evidence": { "domTests": "passed", "browser": "pending" }
      },
      {
        "id": "SfDialog",
        "layer": "components",
        "engine": "reka-ui",
        "version": "2.0.0-draft.1",
        "status": "Implemented",
        "internalDeps": ["SfButton"],
        "npmDeps": { "reka-ui": "^2.2.0" },
        "files": [
          { "path": "core/components/SfDialog/SfDialog.vue", "role": "component", "sha256": "<hex>" },
          { "path": "core/components/SfDialog/SfDialog.css", "role": "style", "sha256": "<hex>" },
          { "path": "core/components/SfDialog/meta.json", "role": "meta", "sha256": "<hex>" }
        ],
        "evidence": { "domTests": "passed", "browser": "pending" }
      }
    ],
    "blocks": []
  },
  "styles": [
    {
      "id": "pixel-art",
      "name": "Meadow · 田园像素",
      "variant": "meadow",
      "themeClass": "sf-theme sf-theme-pixel-art",
      "legacyThemeClass": "sf-theme-meadow",
      "version": "2.0.0-draft.1",
      "status": "Implemented",
      "directionConfirmed": true,
      "productionReady": false,
      "businessThemes": ["tomato"],
      "design": "styles/pixel-art/DESIGN.md",
      "usage": "styles/pixel-art/USAGE.md",
      "tokens": "styles/pixel-art/tokens.json",
      "files": [
        { "path": "styles/pixel-art/tokens.css", "role": "tokens", "sha256": "<hex>" },
        { "path": "styles/pixel-art/skin.css", "role": "skin", "sha256": "<hex>" },
        { "path": "styles/pixel-art/fonts.css", "role": "fonts", "sha256": "<hex>" }
      ],
      "extensions": [],
      "assets": [
        {
          "id": "fusion-pixel-12-zh-hans",
          "kind": "font",
          "path": "styles/pixel-art/assets/fonts/fusion-pixel/fusion-pixel-12px-proportional-zh_hans.woff2",
          "license": "OFL-1.1",
          "licenses": [
            "styles/pixel-art/assets/fonts/fusion-pixel/OFL.txt",
            "styles/pixel-art/assets/fonts/fusion-pixel/LICENSES/ark-pixel.txt",
            "styles/pixel-art/assets/fonts/fusion-pixel/LICENSES/cubic-11.txt",
            "styles/pixel-art/assets/fonts/fusion-pixel/LICENSES/galmuri.txt"
          ],
          "sha256": "037fb51624ec39500a6be28f7eac4aa6a8c9366205b2344dd2b4f182879519ce",
          "status": "Implemented",
          "browserVerified": false
        }
      ],
      "acceptance": { "v1BaselineRef": "v1.0.0" },
      "validation": {}
    },
    {
      "id": "night-handheld",
      "name": "夜读掌机",
      "themeClass": "sf-theme sf-theme-night-handheld",
      "legacyThemeClass": "sf-theme-night-handheld",
      "version": "2.0.0-draft.1",
      "status": "Implemented",
      "directionConfirmed": true,
      "productionReady": false,
      "businessThemes": [],
      "design": "styles/night-handheld/DESIGN.md",
      "usage": "styles/night-handheld/USAGE.md",
      "tokens": "styles/night-handheld/tokens.json",
      "files": [
        { "path": "styles/night-handheld/tokens.css", "role": "tokens", "sha256": "<hex>" },
        { "path": "styles/night-handheld/skin.css", "role": "skin", "sha256": "<hex>" },
        { "path": "styles/night-handheld/fonts.css", "role": "fonts", "sha256": "<hex>" }
      ],
      "extensions": [
        {
          "id": "NightHandheldFrame",
          "version": "2.0.0-draft.1",
          "status": "Implemented",
          "files": [
            { "path": "styles/night-handheld/extensions/NightHandheldFrame/NightHandheldFrame.vue", "role": "component", "sha256": "<hex>" },
            { "path": "styles/night-handheld/extensions/NightHandheldFrame/NightHandheldFrame.css", "role": "style", "sha256": "<hex>" }
          ]
        },
        {
          "id": "NightMilestone",
          "version": "2.0.0-draft.1",
          "status": "Implemented",
          "files": [
            { "path": "styles/night-handheld/extensions/NightMilestone/NightMilestone.vue", "role": "component", "sha256": "<hex>" },
            { "path": "styles/night-handheld/extensions/NightMilestone/NightMilestone.css", "role": "style", "sha256": "<hex>" }
          ]
        }
      ],
      "assets": []
    }
  ],
  "skills": []
}
```

### 5.2 消费侧同步脚本（`factory/sync-consumer.mjs`）能力契约

`factory/sync-consumer.mjs` 负责以确定性方式在业务项目中维护只读风格源码区，杜绝手工零散复制导致的版本漂移与许可遗漏：

| 子命令 | 典型调用方式 | 核心行为与保护机制 |
| :--- | :--- | :--- |
| **`init`** | `node factory/sync-consumer.mjs init --source <lib-dir> --target <app>/src/vendor/style-factory --style pixel-art --components SfButton,SfPanel,SfDialog [--accent tomato] [--with-fonts] [--require-stable]` | 校验 `registry.json` 与源文件真实 SHA-256；自动展开 `internalDeps`（如拉取 `SfDialog` 时自动补齐 `SfButton`）；同步骨架、皮肤、必要素材与上游许可；生成消费侧聚合入口 `index.ts`、`style.css`、`THIRD_PARTY_NOTICES.txt` 与 `style-lock.json`；若选入 `reka-ui` 封装件则明确输出所需 npm 依赖提示 |
| **`add`** | `node factory/sync-consumer.mjs add --lock <app>/style-lock.json --source <lib-dir> --components SfTabs --extensions NightMilestone` | 读取既有 `style-lock.json`，先做本地防篡改校验，再增量同步新增组件/扩展件及其传递依赖，原子更新 `index.ts`、`style.css` 与 `style-lock.json` |
| **`diff`** | `node factory/sync-consumer.mjs diff --lock <app>/style-lock.json --source <lib-dir>` | 仅读比对：输出本地锁文件与源库之间哪些组件/皮肤有版本更新、哪些文件哈希不同、是否新增 npm 依赖或产生破坏性变更 |
| **`update`** | `node factory/sync-consumer.mjs update --lock <app>/style-lock.json --source <lib-dir> [--only SfDialog,style]` | **升级前强制执行本地防篡改检查**：若业务侧直接改过只读区任意文件则立即中止并列出被改路径；校验通过后按最新源码覆盖并刷新 `style-lock.json` 的版本与哈希记录 |
| **`verify`** | `node factory/sync-consumer.mjs verify --lock <app>/style-lock.json [--package-json <path>] [--json]` | 离线防篡改自检（不依赖源库目录）：逐一重新计算锁文件中登记的所有本地文件 SHA-256、核对字体/第三方许可文件存在性、检查 `package.json` 是否声明所需 `npmDeps`（优先读取 `--package-json`，未指定时从锁文件目录向上就近查找 `package.json`）；支持 `--json` 机器可读输出；任一失败返回非零退出码 |

#### Monorepo 子目录落点与 `verify --json` 机器可读契约（项目负责人对齐放行增补）

1. **Monorepo 子目录落点支持**：
   - `init` 支持将只读同步目录与锁文件落盘至任意子包目录（例如 `--target <repo>/apps/web/src/vendor/style-factory --lock <repo>/apps/web/style-lock.json`）。
   - `style-lock.json` 中的 `targetDir`、`files[].localPath`、`noticesFile` 均按相对于**锁文件所在目录**的 POSIX 相对路径记录，确保子包目录移动或跨机检出依然有效，且严禁写入源库或宿主机的绝对路径。
   - `verify` 在核查 `requiredNpmDeps` 时支持 `--package-json <path>` 显式指定清单路径；未显式指定时，从 `style-lock.json` 所在目录开始逐级向上查找最近的 `package.json`（兼容单仓与 Monorepo 子包/根共享依赖场景）。
2. **`verify --json` 标准输出格式**：

```json
{
  "ok": true,
  "lockFile": "apps/web/style-lock.json",
  "packageJson": "apps/web/package.json",
  "checkedFiles": 12,
  "tamperedFiles": [],
  "missingFiles": [],
  "missingLicenses": [],
  "missingDependencies": [],
  "errors": []
}
```

### 5.3 消费端 `style-lock.json` 结构规范

```json
{
  "schemaVersion": 2,
  "syncedAt": "2026-12-06T18:00:00+08:00",
  "source": {
    "factoryVersion": "2.0.0-alpha.1",
    "commit": "c8197745e41fb054cc5ec3b92111fef8ae191498",
    "tag": "v2.0.0-alpha.1",
    "registrySha256": "<source-registry-sha256>",
    "requireStable": false
  },
  "targetDir": "src/vendor/style-factory",
  "style": {
    "id": "pixel-art",
    "version": "2.0.0-draft.1",
    "status": "Implemented",
    "themeClass": "sf-theme sf-theme-pixel-art",
    "businessTheme": "tomato"
  },
  "requiredNpmDeps": {
    "vue": "^3.5.0",
    "reka-ui": "^2.2.0"
  },
  "components": [
    { "id": "SfButton", "version": "2.0.0-draft.1", "status": "Implemented", "engine": "native" },
    { "id": "SfDialog", "version": "2.0.0-draft.1", "status": "Implemented", "engine": "reka-ui" }
  ],
  "extensions": [],
  "assets": [
    { "id": "fusion-pixel-12-zh-hans", "license": "OFL-1.1", "sha256": "037fb51624ec39500a6be28f7eac4aa6a8c9366205b2344dd2b4f182879519ce" }
  ],
  "files": [
    {
      "sourcePath": "core/components/SfButton/SfButton.vue",
      "localPath": "src/vendor/style-factory/core/components/SfButton/SfButton.vue",
      "sha256": "<hex>"
    }
  ],
  "noticesFile": "src/vendor/style-factory/THIRD_PARTY_NOTICES.txt"
}
```

> **路径可移植红线**：`style-lock.json` 内只记录项目相对路径与逻辑版本/Commit，**禁止写入源库在作者本机的绝对路径**。

### 5.4 与 `skills/style-consumer/SKILL.md` 的衔接方式

| 消费流程阶段 | V1 做法 | V2 升级后做法（与既有报告契约无缝衔接） |
| :--- | :--- | :--- |
| **1. 发现与校验** | `inspect-style.mjs <root> <style-id>` 检查 V1 `registry.json` 与 `component-index.json` | 升级 `inspect-style.mjs` 同时兼容 `schemaVersion: 1` 与 `2`：在 V2 下返回风格信息、可继承的全部 `core` 模具清单、该风格专属 `extensions`、是否需要 `reka-ui` 依赖及验收范围 |
| **2. 实现前冻结** | 手写 `consumption-plan.json` 冻结适用组件分母 | 保持 `consumption-plan.json` 契约不变，组件需求映射到 `core/components` 或 `styles/<id>/extensions`，明确区分“可同步复用”与“缺失需回流” |
| **3. 源码同步与开发** | 手工复制整个 `styles/<id>/` 目录并在报告中手算哈希 | 调用 `factory/sync-consumer.mjs init/add` 按需同步至只读目录并生成 `style-lock.json`；业务侧从 `src/vendor/style-factory/index.ts` 导入组件、`style.css` 导入样式，只读区严禁修改 |
| **4. 审计与交付** | 手工核对复制文件哈希并输出 `consumption-report.json` | 先执行 `sync-consumer verify` 证明只读区零篡改与许可完整，再把 `style-lock.json` 哈希清单与 Token 覆盖（≥95%）、复用率（≥80%）、重复实现（0）、真实浏览器与人工视觉验收结果一并写入 `consumption-report.json` |

---

## 6. 数据驱动流水线与多风格单文件检阅台设计

### 6.1 `factory/` 五大脚本取代既有硬编码脚本

| V2 流水线脚本 | 取代的 V1 脚本 | 输入源 | 产出与核心能力 | CI / 门禁退出规则 |
| :--- | :--- | :--- | :--- | :--- |
| **`factory/build-tokens.mjs`** | `scripts/generate-tokens.mjs`、`styles/night-handheld/generate-tokens.mjs` | `core/contracts/token-schema.json` + 全部 `styles/*/style.json` & `tokens.json` | 遍历所有风格校验 L1 必填键、类型与 `businessThemeForbiddenKeys`；自动生成 `styles/<id>/tokens.css`（含 `.sf-theme-<id>`、Portal 穿透、可选 V1 别名、`[data-sf-accent]`、`prefers-reduced-motion`） | 缺键、非法类型、未知 `var()` 引用、违禁覆盖或 `--check` 检测到产物漂移时返回非零退出码 |
| **`factory/build-registry.mjs`** | 手工维护根 `registry.json` 与各风格 `component-index.json` | `core/components/*/meta.json`、`core/blocks/*/meta.json`、`styles/*/style.json`、`styles/*/extensions/*/meta.json`、`styles/*/assets-manifest.json` | 自动计算全部交付文件与许可文件的实时 `sha256`；生成 `core/index.ts` 与符合 `registry-schema.json` 的 V2 `registry.json`（保留并验证独立记录的人工验收/发行声明段） | 文件缺失、循环 `internalDeps`、许可文件不存在或 `--check` 检测到索引漂移时失败 |
| **`factory/audit-factory.mjs`** | `scripts/validate-data.mjs`、`scripts/audit-tokens.mjs` | `registry.json`、`core/**`、`styles/**`、`references/**`、`reports/**` | 1. **全风格 Schema 与 Anatomy 审计**：核对 `meta.json` 声明的 `parts/states` 与 `.vue` 模板钩子；<br>2. **全量 PostCSS Token 审计**：扫描全部 `core/**/*.css` 与 `styles/*/skin.css`，校验 0 未知 `--sf-*`、0 未豁免硬编码设计值；<br>3. **全风格 WCAG 对比度审计**：覆盖全部注册风格及所有 `businessThemes`；<br>4. **业务隔离静态扫描**：阻断 `localStorage`/`setInterval`/`fetch` 等违禁调用；<br>5. **生命周期与哈希审计**：调用 `factory/lib/lifecycle.mjs` 复核 `Verified`/`Stable` 证据与文件哈希；<br>6. 产出 `reports/factory-audit.json`（显式列出 `notVerified` 范围） | 任一风格、任一组件违反硬性规则即阻断；**显式声明自动化通过不代表浏览器渲染或人工视觉验收通过** |
| **`factory/scaffold-component.mjs`** | *（V2 新增）* | 命令行参数 `<SfName> --engine native\|reka-ui [--layer component\|block\|extension --style <id>]` | 一键生成标准四件套（`.vue`/`.css`/`.spec.ts`/`.json`），预填严格 TS 契约、`data-sf-*` Anatomy、`Draft` 初始状态与基础测试断言，并提示在 `workbench/` 注册沙盒卡片 | 重名或名称不符合 `Sf*` / 扩展命名规范时拒绝写入 |
| **`factory/sync-consumer.mjs`** | *（V2 新增，替代手工复制）* | 源库 `registry.json` + 消费端参数 / `style-lock.json` | 执行 `init` / `add` / `diff` / `update` / `verify`，自动解析依赖图与上游许可，写入并校验 `style-lock.json` | 源文件哈希不匹配、`--require-stable` 遇到非 Stable 资产、或本地只读区被篡改时中止 |

> **兼容过渡**：在 Stage 1–2 期间，原有 `scripts/validate-data.mjs`、`scripts/audit-tokens.mjs` 等 V1 脚本保留运行（维持 `npm run check` 不变）；新增 V2 脚本对应独立命令（如 `npm run v2:tokens`、`npm run v2:registry`、`npm run v2:audit`、`npm run v2:workbench`），待 Stage 3 全面切换后再统一收敛。

### 6.2 多风格交互检阅台（`workbench/`）设计

升级 V1 `apps/gallery/ComponentWorkbench.vue` 的轻量化自研方案，避免引入重型 Storybook 依赖，同时提供面向研发自查与人工视觉验收的完整控制台：

1. **顶部全局控制栏（零刷新实时切换）**：
   - **风格切换器**：动态读取 V2 `registry.json` 的 `styles[]`（如 `pixel-art`、`night-handheld` 及未来新风格）；提供**单风格精检模式**与**双风格并排对照模式（Side-by-Side）**，便于同屏验证同一 `core` 模具在不同皮肤下的视觉差异与无损性。
   - **业务强调色切换器**：按当前风格的 `businessThemes` 动态展示（例如 `pixel-art` 提供 `default (meadow)` / `tomato`；`night-handheld` 展示默认钴蓝）。
   - **全局状态矩阵开关**：一键切换 `normal` / `disabled` / `loading` / `error` / `long-zh`（超长中文换行与溢出压测） / `empty`（空状态） / `reduced-motion`（预览减弱动效）。
   - **视口切换器**：提供 `Auto (自适应)`、`Desktop (1280px)`、`Tablet (768px)`、`Mobile (390px)` 容器宽度切换，并清晰标注“桌面缩窗仅作布局自查，真机触控以手机打开离线 HTML 为准”。
2. **四大核心检阅面板**：
   - **资产导航与生命周期清单**：按 `core/components`、`core/blocks` 与当前风格的 `extensions` 分类，标明每件的引擎（`Native` / `Reka UI`）、版本号与生命周期状态徽章（`Draft` / `Candidate` / `Implemented` / `Verified` / `Stable`）。
   - **真实交互沙盒**：展示组件全变体、全尺寸与真实交互（含 Reka UI `SfDialog` 弹窗焦点陷阱、Escape 关闭、遮罩关闭、表单联动与计数反馈；`night-handheld` 下同时展示 `NightHandheldFrame` 包裹通用组件的效果）。
   - **实时消费代码与同步命令生成器**：根据当前所选风格、强调色与组件参数，实时输出可直接粘贴的 `<Sf*>` Vue 模板代码及对应的 `sync-consumer.mjs` 拉取命令。
   - **三层 Token 与对比度检视器**：按 **L1 统一语义 / L2 组件覆写 / L3 风格扩展**分组展示当前风格全部 `--sf-*` 变量、色块、计算值及关键配色对的 WCAG 实时对比度状态。
3. **单文件离线 HTML 导出规范（`workbench/export-standalone.mjs`）**：
   - 继承并扩展 `scripts/export-preview.mjs` 的零外链要求：
     - 将 Vite 构建产物中的 `<script src>` 与 `<link rel="stylesheet">` 全部内联进单个 `workbench-standalone.html`；
     - 将所有活跃风格引用到的 `.woff2` 字体（如 `fusion-pixel-12px-proportional-zh_hans.woff2`）内联为 `data:font/woff2;base64,`；
     - 自动收集并内嵌 `<!-- THIRD PARTY NOTICES ... -->`，完整包含 `vue`、`reka-ui` 以及所有打包字体的上游许可文本；
     - 输出导出文件的 SHA-256 摘要，并由 `audit-factory.mjs` 自动校验零外链、含 Base64 字体与含完整许可声明，确保电脑与手机（如 iQOO 13 等实机本地浏览器）双击离线即可完成人工视觉验收。

---

## 7. 分阶段施工路线图（Stage 1 → Stage 2 → Stage 3）

遵循渐进交付与证据分离原则，V2 建设严格按 3 个阶段推进；**每个 Stage 的子任务通过不等于整阶段或全库晋升 `Stable`**，且始终与现有 P01–P10 治理口径对应记录。

| 阶段 | 核心目标 | 对应治理焦点 | 进入下一阶段前置门槛 |
| :--- | :--- | :--- | :--- |
| **Stage 1** | 建底座、三层 Token 契约与数据驱动流水线 | 契约建模、工程基建与 V1 零回归保护 | 流水线脚本全绿 + V1 `npm run check` 零回归 + 契约评审通过 |
| **Stage 2** | `SfButton` / `SfPanel` / `SfDialog` 双风格冒烟验证 + 多风格检阅台 | 原生与 Reka UI 双底座验证、双风格换皮、消费同步闭环 | 自动化/真实浏览器检查通过 + **用户离线单文件检阅台人工视觉验收通过** |
| **Stage 3** | 迁入既有剩余 7 件 + 硬件壳归位 + 技能升级 + 随业务渐进写入新件 | 全资产收口、跨第二业务复用与 V2 发行复核 | 全库零漂移审计 + 两类业务实机复用验收 + 正式发行人工确认 |

### Stage 1：建底座与数据驱动流水线

- **前置输入**：本冻结图纸 `docs/V2-FACTORY-BLUEPRINT.md`、`v1.0.0` 现有资产与报告。
- **核心交付物**：
  1. 在 `v2-factory` 引入并锁定 `reka-ui` 依赖，在 `THIRD_PARTY_NOTICES.md` 补齐其 MIT 许可归属；
  2. 落盘 `core/contracts/token-schema.json`、`anatomy-schema.json`、`registry-schema.json` 与 `core/styles/{reset,primitives}.css`；
  3. 落盘 `factory/` 全部 5 个核心脚本（`build-tokens.mjs`、`build-registry.mjs`、`audit-factory.mjs`、`scaffold-component.mjs`、`sync-consumer.mjs`）及 `factory/lib/` 模块与对应单元测试；
  4. 为 `pixel-art` 与 `night-handheld` 补齐 V2 L1 语义映射配置（在隔离方式下验证生成结果，**不破坏 V1 现有 `tokens.css` 与 `registry.json` 校验**）。
- **自动化校验门槛**：
  - V1 回归：`npm run check`、`npm test` 全部通过；
  - V2 底座：`factory` 单元测试通过；`build-tokens --check` 对两套风格通过 L1 完备性、类型、禁用覆盖与 WCAG 对比度检查；`vue-tsc --noEmit` 通过。
- **人工验收检查点**：
  - 评审确认 L1 Token 键表、`night-handheld` 新增语义色初始提案，以及 `style-lock.json` 与 `sync-consumer` CLI 接口；本阶段不产出组件视觉验收结论。

### Stage 2：`SfButton` / `SfPanel` / `SfDialog` 双风格冒烟验证

- **前置输入**：Stage 1 全部自动化门槛通过且契约确认。
- **核心交付物**：
  1. 在 `core/components/` 落盘首批 3 件标杆模具（均含四件套）：
     - `SfButton`（原生语义件，验证变体/尺寸/禁用/加载与 `pixel-art` 4px 方形像素破口）；
     - `SfPanel`（原生语义件，验证标题/操作/正文/footer 插槽与面板层次）；
     - `SfDialog`（Reka UI 封装件，验证 Portal 主题穿透、焦点陷阱、Escape 关闭、背景隔离与焦点恢复）；
  2. 落盘 `styles/pixel-art/skin.css` 与 `styles/night-handheld/skin.css`（首批覆盖 3 件模具，实现同一套 `.vue` 零改代码切换田园像素与夜读掌机质感）；
  3. 落盘多风格交互检阅台 `workbench/` 及 `workbench/export-standalone.mjs`，导出单文件离线 `workbench-standalone.html`（支持 `pixel-art` [meadow/tomato] 与 `night-handheld` 切换、并排对照、状态矩阵与 1280/390 视口）；
  4. 在临时沙盒完成一次 `sync-consumer.mjs` 全生命周期演练（`init` → `verify` → 模拟改文件被拦截 → `update`）。
- **自动化校验门槛**：
  - 3 件模具 DOM 单测全部通过；`vue-tsc --noEmit`（strict + strictTemplates）通过；
  - `audit-factory.mjs` 通过（双风格 PostCSS Token 覆盖率 100%、对比度全过、业务隔离 0 违禁、Anatomy 匹配）；
  - 真实浏览器自动化验收：双风格桌面 1280 / 移动 390 渲染检查、`SfDialog` 严格键盘焦点循环/Escape/背景隔离验证、`prefers-reduced-motion` 验证；
  - 离线单文件检阅台零外链、Base64 字体与 `THIRD PARTY NOTICES`（含 Vue + Reka UI + 字体许可）自检通过。
- **人工验收检查点（硬门禁）**：
  - 向用户交付单文件 `workbench-standalone.html`（附 SHA-256），重点人工核验：
    1. `pixel-art` 下的 `SfButton`（像素破口、按压位移、tomato 强调）、`SfPanel`、`SfDialog` 与 V1 已验收基线视觉无损一致；
    2. `night-handheld` 下的按钮、面板、弹窗及新增语义色配色和谐、中文可读性与对比度合格；
    3. 手机/桌面实机点击与弹窗开关手感通过。
  - **未获人工验收前，3 件模具最高登记为 `Implemented`，严禁晋升 `Verified` 或进入 Stage 3 全量迁移。**

### Stage 3：迁入既有剩余 7 件 + 硬件壳归位 + 渐进写入新件

- **前置输入**：Stage 2 获用户人工视觉验收通过。
- **核心交付物**：
  1. **迁入既有剩余 7 件到 `core/`**（四件套 + 双风格皮肤适配）：
     - 原生语义件 5 件：`SfInput`、`SfDateInput`（保留 iQOO 13 已验收原生日期体验）、`SfCheckbox`、`SfSelect`（保留 V1 0.004px 箭头居中修正）、`SfProgress`（保留 `pixel-art` 青绿进度与 `night-handheld` 2px 内边距橘色夹心轨道）；
     - Reka UI 升级件 1 件：`SfTabs`（接入 Reka UI 完整键盘与 ARIA 状态机，保持 V1 简洁外部 API）；
     - 通用展示块 1 件：`core/blocks/SfTimerDisplay`（保留独立蓝灰倒计时与业务零耦合）；
  2. **硬件扩展归位**：将 `NightHandheldFrame`、`NightMilestone` 按四件套规范迁入 `styles/night-handheld/extensions/`，全面消费 `--sf-*` / `--sf-shell-*` 统一 Token；
  3. **技能与索引收口**：升级 `skills/style-builder/SKILL.md` 与 `skills/style-consumer/SKILL.md`（及 `inspect-style.mjs`）全面支持 V2 四层架构、`registry.json`（`schemaVersion: 2`）与 `sync-consumer`；
  4. **随业务渐进写入新件**：后续新通用组件（原生 `SfTag`、`SfEmpty`；Reka UI `SfDropdown`、`SfPopover`、`SfTooltip`、`SfCombobox`、`SfDrawer`、`SfSwitch`、`SfToast`）仅在真实业务需求提出后，按《Candidate 回流单》与模具协议逐件写入，不脱离业务预先空造。
- **自动化校验门槛**：
  - 全库 10+2 件资产单测、`vue-tsc`、`audit-factory.mjs`、`build-tokens --check`、`build-registry --check` 全绿；
  - 在至少两类差异化业务中通过 `sync-consumer` 完成端到端消费验证：复用率 ≥ 80%、Token 覆盖率 ≥ 95%、重复通用组件 0、未授权素材 0、冻结关键交互通过率 100%、`sync-consumer verify` 零篡改通过。
- **人工验收检查点（发行门禁）**：
  - 交付全量 10+2 件多风格离线检阅台 HTML 与两类业务预览包，完成桌面与真机人工视觉验收；
  - 逐项核对 `factory/lib/lifecycle.mjs` 评估结果与 V2 发行复核表，获用户明确发行确认后，方可将 V2 风格包及对应组件晋升为 `Stable`。
