# V2 发行复核表（V2.0.0 正式发行已验收）

- **日期**：2026-12-07
- **分支与工作区**：`v2-factory`（独立工作区 `/Users/lomzxz/orca/workspaces/frontend-style-library/v2-factory`，未触碰原 `main` 目录且未推送远端）
- **治理阶段对应**：对应既有 P04/P05/P07/P08/P09/P10 口径下的 V2 组件工厂全量复用实证与正式发行晋升；已获用户正式发行批复，完成拟发行范围 **`Stable 2.0.0`** 晋升（`soft-aura` 继续保持 `Draft`），为下一步快进合入 `main` 并打 `v2.0.0` 标签做好提交准备。
- **发行后生命周期状态（严格按用户批复范围晋升）**：
  - `core/` 10 件无皮肤模具（9 Components + 1 Block）：**`2.0.0 Stable`**
  - `night-handheld` 2 件硬件扩展（`NightHandheldFrame`、`NightMilestone`）：**`2.0.0 Stable`**
  - `pixel-art`（`2.0.0`）与 `night-handheld`（`2.0.0`）V2 风格包：**`2.0.0 Stable`**（`productionReady: true`）
  - `soft-aura`（`2.0.0-draft.2`）实验对照皮肤：继续保持 **`Draft`**（`directionConfirmed: false`、`productionReady: false`）
  - 完整逐项生命周期评估单见 [v2-style-release-assessment.json](v2-style-release-assessment.json)：全部 10+2 件资产与双复古风格包的 `Verified → Stable` 评估均已补齐 `releaseAcceptance: "passed"`（`allowed: true`、`releaseVersion: "2.0.0"`）。

---

## 1. V2 拟发行范围清单与明确排除项

### 1.1 拟纳入 V2.0.0 正式发行的范围（拍板后统一晋升至 `Stable` / `2.0.0`）

| 类别 | 正式发行内容 | 发行后状态 | 发行版本 | 关键路径 |
| :--- | :--- | :--- | :--- | :--- |
| `core/` 通用模具（10 件） | `SfButton`、`SfPanel`、`SfDialog`（Reka UI）、`SfInput`、`SfDateInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTabs`（Reka UI）、`SfTimerDisplay`（Block） | `Stable` | `2.0.0` | `core/components/*`、`core/blocks/*`、`core/styles/*`、`core/contracts/*`、`core/index.ts` |
| `pixel-art` V2 风格包 | Meadow 田园像素皮肤 + `tomato` 业务强调色 + 授权 `FusionPixel` 像素字体与 OFL 上游许可 | `Stable`（`productionReady: true`） | `2.0.0` | `styles/pixel-art/v2/*`、`styles/pixel-art/assets/fonts/fusion-pixel/*` |
| `night-handheld` V2 风格包 | 夜读掌机硬件皮肤 + 2 件专属硬件扩展（`NightHandheldFrame`、`NightMilestone`） | `Stable`（`productionReady: true`） | `2.0.0` | `styles/night-handheld/v2/*`、`styles/night-handheld/v2/extensions/*` |
| `factory/` 数据驱动流水线（5 脚本） | `build-tokens.mjs`、`build-registry.mjs`、`audit-factory.mjs`、`scaffold-component.mjs`、`sync-consumer.mjs`（含 `init`/`add`/`diff`/`update`/`verify` 与防篡改 `style-lock.json`） | `Stable`（`factoryVersion: "2.0.0"`） | `2.0.0` | `factory/*.mjs`、`factory/lib/*.mjs`、`v2/registry.json` |
| 双模式 Skill 规范与检视脚本 | `skills/style-builder`、`skills/style-consumer` 及兼容 V1/V2 的 `inspect-style.mjs` | 已完成实证 | `2.0.0` | `skills/style-builder/*`、`skills/style-consumer/*` |
| 离线检阅台与双业务实证模板 | V2 多风格检阅台 `workbench/` + 两类独立消费实证应用 `examples-v2/pomodoro-v2` 与 `examples-v2/reading-v2`（已按 `--require-stable` 重新同步） | 已完成实证 | 随 `2.0.0` 归档 | `workbench/*`、`examples-v2/*` |

### 1.2 明确排除在 V2.0.0 正式生产发行之外的项目

1. **`soft-aura`（`2.0.0-draft.2`）**：继续保持 **`Draft`**（`directionConfirmed: false`、`productionReady: false`），仅作为验证 V2 跨流派架构弹性的实验对照皮肤，不纳入生产发行。
2. **P06 通用美术素材包**：尚未交付，继续留在后续待办（`pixel-art` 仅包含已登记授权的 `FusionPixel` 字体）。
3. **跨操作系统 / 其他 Node 版本新机安装验证**：当前锁定安装证据仍为 macOS arm64 + Node 26.6.0，其他平台与 Node 版本验证排在 V2.0.0 之后。
4. **物理手机真机触控与 OS 级减弱动效实测**：本轮 V2 浏览器实测覆盖 macOS Orca 内置 Chromium 桌面 1280px 与 390px 模拟移动视口（既有 V1 iQOO 13 日期输入真机证据仅适用于 V1 原生日期输入场景，不冒充 V2 全量真机覆盖）。

---

## 2. 全量验证实证汇总

### 2.1 V1 零回归与 V2 全厂静态/单测验证

| 验证项 | 命令 | 实测结果 | 证据锚点 |
| :--- | :--- | :--- | :--- |
| V1 数据与 Token 校验 | `npm run check` | **通过**：25 条参考、6 候选、10 件 V1 组件、103/103 Token 覆盖（100%）、8 组对比度、根 `registry.json` 与 `reports/status.json` 零修改 | `scripts/validate-data.mjs`、`scripts/audit-tokens.mjs` |
| 全仓 Node + DOM 单测 | `npm test` | **通过**：**54 / 54 Node 测试 + 63 / 63 Vitest 测试（16 个测试文件）= 117 / 117 全部通过**，零警告零失败 | `tests/*.test.mjs`、`tests/*.spec.ts`、`core/**/*.spec.ts` |
| 主库严格类型检查 | `npm run typecheck` | **通过**：`vue-tsc --noEmit -p tsconfig.json`（`strict: true` + `strictTemplates: true`），0 错误 | `tsconfig.json` |
| 锁文件可移植性审计 | `npm run check:lockfile` | **通过**：230 个锁定依赖包路径与完整性校验通过 | `scripts/audit-lockfile.mjs` |
| V2 Tokens 契约与漂移校验 | `npm run v2:tokens:check` | **通过**：3 套风格均满足 75 项 L1 语义契约，`tokens.css` 零漂移（`night-handheld` 149 键、`pixel-art` 104 键、`soft-aura` 122 键） | `factory/build-tokens.mjs` |
| V2 索引与导出一致性 | `npm run v2:registry:check` | **通过**：`v2/registry.json` 与 `core/index.ts` 与盘面完全一致（9 Components + 1 Block + 2 Extensions + 3 Styles） | `v2/registry.json` |
| V2 全厂静态与生命周期审计 | `npm run v2:audit` | **通过**：CSS Token 覆盖率 **562 / 562 = 100%**（17 文件）、业务隔离扫描 **13 文件 0 违禁**、Anatomy & 生命周期 **12 / 12 + 3 风格 100% 通过**、SHA-256 **48 / 48 通过**、全风格 WCAG 对比度通过 | [v2-factory-audit.json](v2-factory-audit.json) |
| Stage 3 人工视觉验收补录 | 2026-12-07 用户批复 | **已归档**：原文「`验收通过，马上补跑两类真实业务端到端复用实证并准备 V2 正式发行复核`」，对应检阅台 SHA-256 `452bd7ab...`，已据此晋升至 `Verified` | [2026-12-07-V2-STAGE3-MIGRATION.md](2026-12-07-V2-STAGE3-MIGRATION.md#4-人工视觉验收记录2026-12-07-补录) |

> **本轮真实业务消费实证中捕获并即时修复的 1 项真实工厂缺陷**：在业务 B（`examples-v2/reading-v2`，使用无 `businessTheme` 的 `night-handheld` 风格）执行严格 `vue-tsc --noEmit` 时，发现 `factory/sync-consumer.mjs` 在 `accent === null` 时生成的 `export const BUSINESS_THEME = null as const` 触发 TypeScript `TS1355` 报错。已立即在 `factory/sync-consumer.mjs` 修复为无强调色时输出 `export const BUSINESS_THEME = null`，并重新通过 `sync-consumer init` 同步复检通过，进一步证明两类真实 TS 业务消费实证的工程价值。

### 2.2 两类真实业务应用端到端复用实证（`crossProjectReuse`）

两类业务均落盘于 `examples-v2/`（零改动 V1 `examples/`），且均严格经 `node factory/sync-consumer.mjs init` 同步 V2 源码至各自的只读目录 `src/vendor/style-factory`，全程未手工改动只读同步区任何文件。

| 实证维度 | 业务 A：`examples-v2/pomodoro-v2`（番茄专注计时与复盘） | 业务 B：`examples-v2/reading-v2`（夜读学习清单与里程碑打卡） |
| :--- | :--- | :--- |
| 消费风格与模式 | `pixel-art`（`2.0.0`，`Stable`）+ `tomato` 强调 + `--with-fonts --require-stable`（FusionPixel OFL） | `night-handheld`（`2.0.0`，`Stable`）+ 双硬件扩展（`NightHandheldFrame`、`NightMilestone`）+ `--no-fonts --require-stable` |
| 复用资产清单 | `SfButton`（自动展开）、`SfPanel`、`SfInput`、`SfDateInput`、`SfSelect`、`SfCheckbox`、`SfProgress`、`SfTabs`、`SfDialog`、`SfTimerDisplay` | `SfButton`（自动展开）、`SfPanel`、`SfInput`、`SfDateInput`、`SfSelect`、`SfCheckbox`、`SfProgress`、`SfTabs`、`SfDialog`、`NightHandheldFrame`、`NightMilestone` |
| 冻结分母复用率 | **10 / 10 = 100%**（目标 ≥ 80%） | **11 / 11 = 100%**（目标 ≥ 80%） |
| 重复通用组件实现数 | **0** | **0** |
| 未授权素材数 | **0**（内嵌 `OFL.txt` 与 3 份上游字体许可） | **0** |
| `sync-consumer verify --json` | **通过**：`checkedFiles: 43`、`tamperedFiles: []`、`missingFiles: []`、`missingLicenses: []`、`missingDependencies: []`、零宿主机绝对路径泄漏 | **通过**：`checkedFiles: 40`、`tamperedFiles: []`、`missingFiles: []`、`missingLicenses: []`、`missingDependencies: []`、零宿主机绝对路径泄漏 |
| 应用层 CSS Token 覆盖率 | **79 / 79 = 100%**（`examples-v2/pomodoro-v2/src/app.css`，豁免 6 条零值/透明声明，0 报错） | **70 / 70 = 100%**（`examples-v2/reading-v2/src/app.css`，豁免 6 条零值/透明声明，0 报错） |
| 严格类型与构建（`v2:typecheck:apps` / `v2:export:apps`） | **通过**：`vue-tsc` 0 错误、Vite 构建 108ms、单文件离线 HTML 零外链校验通过 | **通过**：`vue-tsc` 0 错误、Vite 构建 104ms、单文件离线 HTML 零外链校验通过 |
| 业务逻辑与组件单测（`v2:test`） | **通过**（`tests/v2-apps.spec.ts` 2/2 通过，零警告） | **通过**（`tests/v2-apps.spec.ts` 2/2 通过，零警告） |
| 消费契约档案 | [consumption-plan.json](../examples-v2/pomodoro-v2/consumption-plan.json) / [consumption-report.json](../examples-v2/pomodoro-v2/consumption-report.json) | [consumption-plan.json](../examples-v2/reading-v2/consumption-plan.json) / [consumption-report.json](../examples-v2/reading-v2/consumption-report.json) |

### 2.3 真实浏览器端到端实测（Orca 内置 Chromium，直接加载 `file://` 离线单文件）

| 应用 | 实测关键交互与观测结果 | 控制台错误 / 外链请求 | 桌面 / 390px 横向溢出 | 实测截图 |
| :--- | :--- | :--- | :--- | :--- |
| **`pomodoro-v2`** | 1. 切换「5 秒演示样例」→ `00:05`，启动后自然归零自动写入当日第 3 条番茄记录（今日 `3/4` 颗、`75%`、累计 5 条），暂停与重置恢复 `00:05`；<br>2. 打开「计时设置」`SfDialog` 验证 Portal 挂载 `BODY` 并镜像 `data-sf-portal-theme="pixel-art"` / `data-sf-accent="tomato"`，按 `Escape` 关闭后焦点精确回到 `data-pomo-open-settings` 触发按钮；<br>3. 修改任务名为「整理 V2 发行复核清单与兼容性说明」与 `15 分钟` 保存后读数更新为 `15:00` 并持久化至 `localStorage`；<br>4. 聚焦「当前专注」标签按 `ArrowRight` 跳过禁用项「云端协作（未启用）」切入「复盘筛选」；<br>5. 设置开始日期 `2026-12-07` + 分类「深度编码」，命中收敛至 2 条（26 分钟）；<br>6. `tomato` 强调（`#b64c39`）下倒计时数字仍锁定 `rgb(76, 101, 123)`（`#4c657b`）、进度填充仍锁定 `rgb(87, 127, 120)`（`#577f78`）。 | `0` / `0` | 桌面 `0px` / 390px `0px` | [desktop](screenshots/v2-release/pomodoro-v2-desktop.png) · [dialog](screenshots/v2-release/pomodoro-v2-dialog.png) · [mobile-390](screenshots/v2-release/pomodoro-v2-mobile-390.png) |
| **`reading-v2`** | 1. 打开「新增夜读任务」`SfDialog` 空提交触发 `aria-invalid="true"` 与 `role="alert"`（`请输入书名或章节标题，不能为空`）；<br>2. 填入超长中文书名（`《跨流派组件工厂工程实践》第 7 章：只读同步防篡改校验与离线单文件零外链归档`）+ `2026-12-10` + 高优先保存后列表增至 5 项，进度条更新至 `40%`，`NightMilestone` 刷新为「夜读启程 · 已打卡 2 / 5 项（40%）」；<br>3. 勾选新增项后更新至 `60%`（顶部批量框保持 `indeterminate=true`）；点击批量复选框后清除半选态并全选，`NightMilestone` 刷新为「全书单通关 · 5 / 5 项（100%）」；<br>4. 键盘 `ArrowRight` 从「今日书单」切入「筛选查询」，按「已打卡 + 高优先」精准命中 `3 / 5` 项；<br>5. 刷新页面后 `localStorage` 完整恢复 5 项任务与 `100%` 里程碑；<br>6. 实测 2px 夹心橘色轨（`padding: 2px`、`rgb(232, 219, 190)`、`rgb(179, 74, 18)`），`NightHandheldFrame` 机身与内屏零裁切。 | `0` / `0` | 桌面 `0px`（机身 `470px`） / 390px `0px`（机身 `374px`） | [desktop](screenshots/v2-release/reading-v2-desktop.png) · [dialog](screenshots/v2-release/reading-v2-dialog.png) · [mobile-390](screenshots/v2-release/reading-v2-mobile-390.png) |

---

## 3. 三份离线验收单文件入口与 SHA-256 指纹

以下 3 份单文件 HTML 为 **`Stable 2.0.0` 正式发行重导出产物**，均已校验零 `<script src>`、零 `<link rel="stylesheet">`、零外链请求且内嵌完整上游开源许可（Vue MIT + Reka UI MIT/NOTICE；含像素字体者额外内嵌 Base64 `.woff2` 与 FusionPixel SIL OFL 许可），可直接双击在本地浏览器离线打开：

| 离线单文件 | 用途与展示版本 | 文件大小（Bytes） | SHA-256 |
| :--- | :--- | ---: | :--- |
| [dist-v2/workbench-standalone.html](../dist-v2/workbench-standalone.html) | V2.0.0 全量 10+2 多风格离线检阅台（明确展示 `pixel-art` / `night-handheld` 及 10+2 件资产为 **`2.0.0 Stable`**，`soft-aura` 为 **`Draft`**） | `1,272,587` | `d8fada38e92abf38d5f129b07d76cd85bfc399a5da9a9dd426ef014a7d70b570` |
| [dist-v2/pomodoro-v2-standalone.html](../dist-v2/pomodoro-v2-standalone.html) | 业务 A：番茄专注计时与复盘（`pixel-art 2.0.0 Stable` + `tomato` + FusionPixel，`--require-stable` 同步） | `1,134,784` | `fe12b7b8b1c3ab4c5e06f823ea90ab3c9245268d72cf09e80f9ee775d2507b61` |
| [dist-v2/reading-v2-standalone.html](../dist-v2/reading-v2-standalone.html) | 业务 B：夜读清单与里程碑打卡（`night-handheld 2.0.0 Stable` + 双硬件扩展，`--require-stable` 同步） | `215,113` | `45815db83d903ea927fd119ca658aa338922cac8c5e5e5277c92277b6b8164a9` |

> 历史复核基线留档（晋升 `Stable` 前送审版本）：检阅台 `452bd7ab4df5b0dc20680b9b8097194592f316d3d31d84cf2c0031ec9d2505b1`（`1,258,210` B）、业务 A `ae4d7e9fcd848bf2256ee30867cff727110757a31bf05e391fbad137a71c6d81`（`1,134,774` B）、业务 B `8746c24fe2bbee96cd63905c974b68b4bb761523a400b8f2d46ac76f0f823ec4`（`215,103` B）。

---

## 4. V1 / V2 共存与合入 `main` 零中断方案

当前 `v2-factory` 分支从头设计为与 V1（`main @ v1.0.0`）**严格物理隔离共存**，后续在您拍板发行后合入 `main` 并打 `v2.0.0` 标签时，可确保既有 V1 业务项目（例如正在消费 V1 的 `pomogo` 等）**零改动、零中断继续运行**：

1. **目录与注册表零冲突**：
   - V1 资产完整保留在原路径：根 `registry.json`（`schemaVersion: 1`）、`reports/status.json`、`styles/pixel-art/{index.ts,entry.ts,tokens.*,components.css,components/*,blocks/*}`、`styles/night-handheld/{index.ts,entry.ts,tokens.*,components.css,components/*}`、`examples/pomodoro`、`examples/task-manager` 与所有 V1 npm 脚本均未发生破坏性变更；
   - V2 资产全部位于独立路径：`core/`、`factory/`、`v2/registry.json`（`schemaVersion: 2`）、`styles/*/v2/`、`workbench/`、`examples-v2/`、`dist-v2/` 以及 `v2:*` 前缀脚本。
2. **Skill 与检视脚本双模式向下兼容**：
   - `skills/style-consumer/scripts/inspect-style.mjs` 默认仍读取根 `registry.json`（`schemaVersion: 1`），`tests/style-inspector.test.mjs` 12/12 V1 用例持续全绿；新项目通过 `--registry v2/registry.json` 即进入 V2 模式。
3. **平滑演进路径**：
   - 既有 V1 消费方（如 `pomogo`）：保持 `v1.0.0` 或直接跟踪 `main` 均无需任何代码修改，原有的 CSS 变量别名（`--sf-*` / `--nh-*`）与 V1 导出入口完整保留；
   - 新启动业务项目：按 `skills/style-consumer/SKILL.md` 使用 `node factory/sync-consumer.mjs init --registry v2/registry.json` 按需同步 V2 源码并锁定 `style-lock.json`（正式发行 `Stable` 后可开启 `--require-stable` 硬门禁）。

---

## 5. 残余边界与待拍板决定项

### 5.1 诚实记录的残余边界（未在本次宣称覆盖）

1. **物理手机真机触控与输入法**：本轮 `pomodoro-v2` 与 `reading-v2` 的移动端验证均在 macOS Orca 内置 Chromium `390×844` 模拟移动视口下完成，未在真实手机（如 iOS Safari / Android 原生浏览器）做实体触控、虚拟键盘顶起与系统原生日期滚轮复测。
2. **操作系统级减弱动效（`prefers-reduced-motion: reduce`）**：已通过 V2 Token 自动化生成与检阅台预览态验证归零规则，未在 macOS / iOS / Android 系统辅助功能层做实机切换复测。
3. **跨平台安装矩阵**：未在 Windows 或 Linux 及其他 Node 主版本上重跑干净 `npm ci`。

### 5.2 待用户审阅并拍板的最终决定项

请您在本地双击打开上述 2 个新业务离线单文件（`dist-v2/pomodoro-v2-standalone.html` 与 `dist-v2/reading-v2-standalone.html`）并审阅本复核表及 [v2-style-release-assessment.json](v2-style-release-assessment.json) 后，给出明确指令：

- 若认可当前范围、证据与残余边界，请回复：**「按此范围发行 V2」**
  - 获批后我们将按门禁把 10 件 `core` 模具、2 件 `night-handheld` 扩展及 `pixel-art` / `night-handheld` V2 风格包正式由 `Verified` 晋升至 **`Stable`（`2.0.0`，`productionReady: true`）**，保持 `soft-aura` 为 `Draft`，重跑全量 V1/V2 校验并按您的指示决定是否合入 `main` 与打 `v2.0.0` 标签。
- 若有任意视觉细节、交互或发行范围需要调整，请直接指出，我们在 `v2-factory` 分支继续修正后再复核。

---

## 正式发行验收

- **验收日期**：2026-12-07
- **用户批复原文**：`按此范围发行 V2，合入 main 并打 v2.0.0 标签（保留 V1 兼容零中断）`
- **正式发行范围（统一晋升至 `2.0.0 Stable`）**：
  1. **10 件 `core/` 无皮肤通用模具（`2.0.0 Stable`）**：`SfButton`、`SfPanel`、`SfDialog`（Reka UI）、`SfInput`、`SfDateInput`、`SfCheckbox`、`SfSelect`、`SfProgress`、`SfTabs`（Reka UI）、`SfTimerDisplay`（Block）。
  2. **2 件 `night-handheld` 硬件扩展（`2.0.0 Stable`）**：`NightHandheldFrame`、`NightMilestone`。
  3. **`pixel-art` V2 风格包（`2.0.0 Stable`，`productionReady: true`）**：Meadow 田园像素皮肤 + `tomato` 业务强调色 + 授权 `FusionPixel` 像素字体（`styles/pixel-art/v2/assets-manifest.json`，`Stable`、`OFL-1.1` 及 3 份上游许可完整随行）。
  4. **`night-handheld` V2 风格包（`2.0.0 Stable`，`productionReady: true`）**：夜读掌机实体硬件皮肤与 2 件专属硬件扩展。
  5. **`factory/` 5 脚本与双模式 `skills/`（`factoryVersion: "2.0.0"`）**：`build-tokens.mjs`、`build-registry.mjs`、`audit-factory.mjs`、`scaffold-component.mjs`、`sync-consumer.mjs` 及兼容 V1/V2 的 `skills/style-builder`、`skills/style-consumer`（含 `inspect-style.mjs`）。
- **明确不晋升 / 保留边界**：
  - `soft-aura`（`2.0.0-draft.2`）继续保持 **`Draft`**（`directionConfirmed: false`、`productionReady: false`），在 `--require-stable` 门禁下继续被准确拦截。
  - V1 资产与路径（根 `registry.json` `schemaVersion: 1`、`reports/status.json`、`styles/pixel-art/{tokens.*,components/*,assets-manifest.json}`、`styles/night-handheld/{tokens.*,components/*}` 及 V1 脚本）零修改、零中断共存。
  - 残余边界（物理手机真机触控/输入法、OS 级 `prefers-reduced-motion` 实机切换、跨 OS / 其他 Node 版本干净 `npm ci` 及 P06 通用美术素材包）如实保留，未在本次宣称覆盖。
- **发行后产物与 `--require-stable` 复验摘要**：
  - 离线检阅台与双业务应用已以 `Stable 2.0.0` 重新同步（`sync-consumer init ... --require-stable`）并重新导出；检阅台明确展示 `Factory 2.0.0`、`pixel-art` / `night-handheld` 及 10+2 件资产为 **`2.0.0 Stable`**，`soft-aura` 为 **`Draft`**。
  - 最终 `Stable 2.0.0` 三份离线单文件精确字节大小与 SHA-256 指纹：
    - `dist-v2/workbench-standalone.html`：`1,272,587` Bytes / `d8fada38e92abf38d5f129b07d76cd85bfc399a5da9a9dd426ef014a7d70b570`
    - `dist-v2/pomodoro-v2-standalone.html`：`1,134,784` Bytes / `fe12b7b8b1c3ab4c5e06f823ea90ab3c9245268d72cf09e80f9ee775d2507b61`
    - `dist-v2/reading-v2-standalone.html`：`215,113` Bytes / `45815db83d903ea927fd119ca658aa338922cac8c5e5e5277c92277b6b8164a9`
