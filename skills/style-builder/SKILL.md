---
name: style-builder
description: 建设或扩展可跨项目复用的前端风格包，完成参考研究、审美确认、设计规范、组件、素材、验证模板和资产注册。已有风格下的业务页面开发使用 style-consumer。
---

# Style Builder

将视觉方向转成可运行、可追溯的工程资产。沿用用户技术约束；无约束时采用 Vue 3.5+、TypeScript（strict + strictTemplates）、Vite、三层 CSS Tokens（`--sf-*`）、原生语义组件与 Reka UI 无头封装底座，不因像素风引入游戏引擎。

## 输入与任务状态

定位用户指定风格库，读取根 `registry.json`（V1 `schemaVersion: 1`）与/或 `v2/registry.json`（V2 `schemaVersion: 2`）、相关 `DESIGN.md`、`core/contracts/`（`token-schema.json`、`anatomy-schema.json`、`registry-schema.json`）、`assets-manifest.json` 和验收记录。没有风格库时建立 V2 四层最小结构：`core/`（无皮肤骨架模具与契约）、`styles/`（多风格皮肤与专属扩展）、`factory/`（数据驱动脚本）、`workbench/`（多风格离线检阅台），同时隔离 `references/`、`examples/`、`skills/`、`reports/`。

为阶段记录目标、输入、任务、交付、通过条件、实际证据和未解决问题。只推进依赖满足的任务；独立研究可并行。按版本和范围引用用户之前的明确确认，无须反复确认。

## 研究与审美闸门

1. 主动检索 Behance、Dribbble、Game UI Database、Figma Community、GitHub、itch.io、Kenney、Lospec 和实际产品。按页面、组件、布局、导航、游戏 UI、图表、素材、反馈及反例分类，重代表性而非固定数量。不可访问时记录失败和替代，不写“已获取”。
2. 每项参考记录唯一 ID、名称、原链接、作者/项目、细分风格、类型、主要特征、借鉴内容、授权边界和允许保存的本地路径。视觉参考图片不得直接进入生产素材目录。
3. 对已有组件查技术栈、覆盖、许可/再分发、维护线索、安装、兼容性、风格一致性和二次开发成本，选择直接引入、封装、参考重写、自主实现或暂不采用。公开宣称、文档/源码确认、实际运行分别记录；Star 不代替验证。
4. 用同一业务提供明显不同的低成本小样，说明配色、组件形态、密度、适用场景和局限。让用户选喜欢/一般/不喜欢或 A/B，提炼视觉喜恶、可接受边界、密度、游戏化、中文可读性及适用场景。

**主视觉未明确确认时，停在可浏览候选和少量原型，不建设大量正式组件。** 偏好导出、投票、沉默和 AI 建议均不代替确认。只要求研究/候选时，到此交付。

## V2 四层架构设计与工程化

- **三层统一 Token 契约（`core/contracts/token-schema.json`）**：
  - 所有风格统一 `--sf-*` 前缀并 100% 实现 75 项 L1 必填语义 Token（`control-height-md >= 44px`、`motion-none === 0ms`），通过 L2（`--sf-comp-*`）做组件级覆写、L3（`--sf-art-*` / `--sf-shell-*` / `--sf-shape-*`）承载风格专属美术与外壳特征（严禁泄漏进 `core/`）；
  - 业务强调色（`businessThemes`）严禁覆写 `color-timer`、`color-progress`、`color-progress-track`、`color-focus`、`color-error` 等受保护键；
  - 以手写 `tokens.json` 为唯一真源，通过 `factory/build-tokens.mjs` 自动生成严格容器作用域（`.sf-theme.sf-theme-<id>` + `[data-sf-portal-theme="<id>"]`，禁止 `:root`）并自动注入 `@media (prefers-reduced-motion: reduce)` 的 `tokens.css`。
- **一组件一目录模具协议（`core/components/`、`core/blocks/`、`styles/<id>/v2/extensions/`）**：
  - 使用 `factory/scaffold-component.mjs` 生成标准四件套（`.vue` / `.css` / `.spec.ts` / `meta.json`）；
  - 简单语义控件（按钮、面板、输入、原生日期、复选、原生选择、进度、展示块）保持纯原生 HTML 语义实现；复杂浮层与复合键盘交互（Dialog、Tabs 及按需新增的 Dropdown/Popover 等）采用 Reka UI 无头封装并统一暴露 `Sf*` 受控 API 与 `data-sf-component / part / state / variant / size` Anatomy 钩子；
  - **核心零分支与业务隔离铁律**：`core/` 中严禁出现任何 `if (style === ...)` 风格条件分支，严禁写入 `localStorage`、`sessionStorage`、`indexedDB`、`setInterval`、`fetch`、计时驱动或游戏奖励逻辑；风格专属物理结构件（如掌机外壳 `NightHandheldFrame`、`NightMilestone`）归入 `styles/<id>/v2/extensions/`；
  - 不同风格的视觉质感统一通过各自 `skin.css` 注入，不修改通用模具 `.vue` 源码。
- **数据驱动流水线与多风格离线检阅台**：
  - `factory/build-tokens.mjs`（Token 校验、编译与 `--check` 漂移拦截）；
  - `factory/build-registry.mjs`（扫描 `meta.json` / `style.json` / `assets-manifest.json`，自动计算 SHA-256 并产出 `v2/registry.json` 与 `core/index.ts`）；
  - `factory/audit-factory.mjs`（全风格 Schema、Anatomy、PostCSS Token 覆盖率、WCAG 对比度、业务隔离与生命周期审计，产出 `reports/v2-factory-audit.json`）；
  - `factory/sync-consumer.mjs`（消费端按需源码同步与 `style-lock.json` 防篡改闭环）；
  - `workbench/` 与 `workbench/export-standalone.mjs`：导出零外链单文件离线 `workbench-standalone.html`（内嵌 Base64 `.woff2` 字体与完整 `THIRD PARTY NOTICES`），用于桌面与手机实机人工视觉验收；绝不把静态图片当组件平台。
- **授权素材与业务验证**：
  - 只引入实际需要且授权清楚的素材，维护来源、作者、许可、商用/修改/再分发限制、分辨率、网格、配色、光照和使用场景；AI 辅助原创另记生成方式；公开图片不默认可商用。
  - 用第一业务验证完整交互与视觉，用明显不同的第二业务通过 `sync-consumer` 验证跨项目复用。分别记录构建、静态审计、DOM 测试、真实桌面/移动浏览器渲染与人工视觉验收；自动截图或测试通过不能替代审美确认。

## 注册、版本与回流

采用 `Draft → Candidate → Implemented → Verified → Stable → Deprecated`。风格包、模具与扩展件分别记录版本、兼容性与迁移；文档完整或自动化脚本全绿不自动晋升 `Verified` 或 `Stable`。注册前读取 [asset-contract.md](references/asset-contract.md) 检查索引、哈希与验收口径。

让独立会话仅凭 `style-consumer`、索引、设计规范、同步脚本和授权素材完成第二业务，不提供前一业务临时代码或预期答案。有执行授权时直接开展，不扩大到发布或外部生产系统。

新增通用能力一律按真实业务缺失提交《Candidate 回流单》，先去耦、审重、审计 Token/独立性/交互/授权，再通过多风格离线检阅台与第二业务复用验证后晋升。业务专用块留在应用层，不强行入库。

## 交付

交付可浏览多风格离线检阅台（附文件大小与 SHA-256）、设计规范、自动生成并校验的资产索引、全量审计报告、测试与验证边界说明。将重要结论标为公开资料、源码、实际运行、AI 推断或待验证。报告完成事项、访问方式、证据、假设、阻塞、技术决策、下一阶段及用户参与。
