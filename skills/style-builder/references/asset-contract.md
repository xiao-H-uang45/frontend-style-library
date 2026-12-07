# 资产契约与验收（兼容 V1 与 V2）

## 索引结构

- **V1（`schemaVersion: 1`，仓库根 `registry.json`）**：记录 `styles[]` 的 `id`、`path`、`version`、`status`、`design`、`tokens`、`components`、`assets`、验收范围及限制；各风格通过 `component-index.json` 与 `assets-manifest.json` 登记单件与素材。
- **V2（`schemaVersion: 2`，`v2/registry.json` / 收口后根 `registry.json`，受 `core/contracts/registry-schema.json` 约束）**：由 `factory/build-registry.mjs` 自动生成并经 `--check` 防漂移校验，统一记录：
  - `runtimeContract`（`vue`、`reka-ui` 等运行时依赖契约）；
  - `core.styles`、`core.components`、`core.blocks`（无皮肤通用骨架模具，`engine: native | reka-ui`、`anatomy`、`internalDeps`、`npmDeps`、`files[].sha256`、`evidence`）；
  - `styles[]`（每套风格的 `themeClass`、`businessThemes`、自动生成的 `tokens.css` 与手写 `skin.css`/`fonts.css`、风格专属 `extensions[]`、带上游许可清单的 `assets[]`、以及独立记录的 `acceptance` / `validation`）。
- 所有路径相对风格库根目录，严禁写入宿主机绝对路径。

## V2 自动化厂级门禁（不替代人工验收）

- `factory/build-tokens.mjs --check`：75 项 L1 必填语义 Token、`control-height-md >= 44px`、`motion-none === 0ms`、受保护键禁止被 `businessThemes` 覆写、零 `:root` 污染、自动注入 `prefers-reduced-motion`。
- `factory/build-registry.mjs --check`：全量文件 SHA-256、循环 `internalDeps` 拦截、产物无手工漂移。
- `factory/audit-factory.mjs`：PostCSS 全量 Token 覆盖率、WCAG 对比度（支持 hex 与 `rgba()` 合成）、业务隔离违禁 API 扫描（禁止 `localStorage`/`sessionStorage`/`indexedDB`/`setInterval`/`fetch` 等）、Anatomy 钩子匹配与生命周期证据复核。
- `workbench/export-standalone.mjs`：单文件离线 HTML 零外链、Base64 `.woff2` 字体内嵌、完整 `THIRD PARTY NOTICES`（含 Vue、Reka UI 与字体许可）。

## 发布证据（证据分离铁律）

| 范围 | 所需证据 | 不能替代 |
| --- | --- | --- |
| 来源 | 作者、原链接、授权文字或文件、哈希 | 搜索摘要或 AI 猜测 |
| 实现 | 实际文件、构建、运行预览、`v2:audit` 通过 | 项目自述或计划 |
| 交互 | 冻结场景及真实浏览器执行结果，跳过不算通过 | 仅挂载、jsdom 或 mock 证明原生行为 |
| 视觉 | 实际桌面/移动渲染、离线检阅台人工范围化确认 | 代码检查、自动差异或旧版本确认 |
| 复用 | 独立第二业务、`style-lock.json`、`sync-consumer verify`、复用报告 | 第一业务 SSR 或独立构建 |
| 维护 | 版本、兼容性、迁移、晋升/回滚记录 | 文件夹叫 stable |

## 指标先冻结范围

- 复用率 = 实际复用的已有适用组件种类 / 实现前冻结的已有适用组件种类，初始目标 ≥80%。业务专用块另列，不因缺组件删业务。
- Token 覆盖 = 明确生产文件范围内引用注册 Token 的应参数化声明 / 全部应参数化声明，初始目标 ≥95%（V2 工厂内部 `core/` 与 `skin.css` 要求 100%）。纳入颜色、字体、字号、间距、边框、阴影、动效和 SVG 填色；零值、auto、布局比例、数据驱动几何等逐项豁免。声明中有 var 不代表可忽略其他硬编码值。
- 重复通用组件目标 0，核对语义职责和代码，不只匹配名称。
- 未授权生产素材目标 0，每个打包文件对应许可证据，研究参考单列。
- 关键交互通过率 = passed / 冻结场景总数，初始目标 100%；未跑、跳过、基础设施失败仍在分母。
- 未确认视觉回归目标 0，自动截图通过不代表人工验收。

以上是本项目初始目标，不是行业标准；改变口径/阈值须有实验依据，不能通过删需求粉饰。

## 回流与兼容性

记录来源业务、可复用场景、已有替代、耦合、API、依赖、授权、测试/视觉范围、版本、候选状态、审计证据、晋升或拒绝原因。保留旧版本或迁移记录，避免直接污染已验收版本。
