# Frontend Style Factory

个人前端风格资产流水线。V1 提供 Meadow 和夜读掌机，两套风格包均为 `0.1.0 Stable`；**V2.0.0 已正式发行**（10 件 `core/` 无皮肤模具 + 2 件 `night-handheld` 硬件扩展 + `pixel-art` / `night-handheld` V2 风格包均为 `2.0.0 Stable`，`soft-aura` 保持 `Draft` 对照），与 V1 资产严格物理隔离、零中断共存。兼容与验收范围见 [V1 发行记录](reports/2026-12-05-V1-RELEASE-REVIEW.md#正式发行验收) 与 [V2 发行复核表](reports/2026-12-07-V2-RELEASE-REVIEW.md#正式发行验收)。

```sh
# V1 默认兼容检视（根 registry.json，schemaVersion: 1）
node skills/style-consumer/scripts/inspect-style.mjs . pixel-art --require-stable
node skills/style-consumer/scripts/inspect-style.mjs . night-handheld --require-stable

# V2.0.0 Stable 检视与源码同步（v2/registry.json，schemaVersion: 2）
node skills/style-consumer/scripts/inspect-style.mjs . pixel-art --registry v2/registry.json --require-stable
node skills/style-consumer/scripts/inspect-style.mjs . night-handheld --registry v2/registry.json --require-stable
node factory/sync-consumer.mjs init --source . --target <app>/src/vendor/style-factory --lock <app>/style-lock.json --style pixel-art --accent tomato --components SfPanel,SfDialog,SfTimerDisplay --with-fonts --require-stable
node factory/sync-consumer.mjs verify --lock <app>/style-lock.json --json
```

V2 工厂常用命令：`npm run v2:tokens`、`npm run v2:tokens:check`、`npm run v2:registry`、`npm run v2:registry:check`、`npm run v2:audit`、`npm run v2:test`、`npm run v2:workbench:export`、`npm run v2:typecheck:apps`、`npm run v2:export:apps`、`npm run v2:verify:apps`。离线检阅台与双业务实证产物位于 `dist-v2/`（`workbench-standalone.html`、`pomodoro-v2-standalone.html`、`reading-v2-standalone.html`）。

2026-12-03 用户已确认田园番茄方向及按钮/配色基线。完整番茄业务模板已实现，复用九类组件；22 项 Node、24 项 DOM 测试及独立构建通过。已用真实浏览器验证计时、刷新、一次完成记账、原生弹窗与桌面/移动布局。完整番茄业务已获人工验收。两份项目内规范已独立调用；第二个学习任务管理器已完成，18 项业务测试与桌面/移动检查通过，修正版也已获人工验收。个人技能目录安装及部分完整验证仍未完成。

## 最新审美反馈 · 2026-12-03

用户已在对话明确回复“按这版继续”。确认记录见 reports/preference-profile.json，本轮工程交付见 reports/2026-12-03-VISUAL-REFINEMENT.md。

## 本轮审阅

打开 component-workbench.html 查看参数、状态、主题、交互、调用片段及 Tokens。tomato-meadow-preview.html 保留已确认的业务样板，pixel-style-board.html 保留原始风格候选。页面、字体和参考图已内联。
本轮已实际启动并检查本地番茄应用。使用 `npm run dev:pomodoro` 打开打印的成功地址，或打开自包含 `pomodoro.html`。完整交付与限制见 reports/2026-12-03-POMODORO.md。

查看 reports/2026-12-03-VISUAL-REFINEMENT.md 获取当前阶段结论。reports/STAGE-DELIVERY.md 是首轮历史记录。

## 运行

```sh
npm ci
npm run typecheck
npm run check:lockfile
npm run dev
npm run build
npm run export
npm run check
npm test
npm run build:library
npm run check:library
npm run dev:pomodoro
npm run export:pomodoro
npm run check:pomodoro
```

主工程和独立任务示例已提交 package-lock.json，使用官方 registry 的精确版本及完整性校验。同平台干净依赖安装、测试和构建已验证。Node 声明范围为 ^22.13.0 或 >=24.0.0，本轮实际运行 Node 26.6.0、npm 11.18.0，其他系统和版本尚未实测。历史缓存链接脚本仅作离线应急。

`npm run typecheck` 严格检查主库、工作台、番茄钟及 TS 测试；checkJs=false，不代表 JS 模块内部或第二业务全量严格类型检查通过。详见 reports/2026-12-03-TYPECHECK-INSTALL.md。

## 资产边界

- references/pixel-art：来源、授权与研究资料，不是可分发生产素材。
- apps/gallery：审美对比与研究浏览原型，不是正式番茄钟产品。
- styles/pixel-art、styles/night-handheld：已发行的风格规范、Tokens、组件、用法与索引。单个组件状态见各自索引。
- examples/pomodoro：独立番茄业务页面、纯函数模型、存储及原创场景；不注册业务逻辑为通用组件。
- reports：任务状态、技术决策、阶段证据、风险与问题。
- skills：两份项目内开发规范已封装并独立调用；个人目录安装仍未完成。

来源状态分为公开资料、源码、实际运行、AI 推断、待验证。GitHub 最后 push 时间仅是维护线索，不代表发布质量。

组件工作台仅作为 V1 独立预览的有限替代；Storybook 尚未集成，DOM 测试与源码审计不代替浏览器或人工视觉验收。


## 跨项目验证

打开 task-manager.html，或运行 npm run dev:task-manager。源码和独立输入快照在 examples/task-manager；npm run test:task-manager 运行业务测试。跨项目范围、18 项测试、7/7 复用、独立审计与未运行部分见 reports/2026-12-03-CROSS-PROJECT.md。项目内两份开发规范由 AGENTS.md 路由，个人目录安装状态单独记录。


下拉箭头布局修正（candidate.4）已同步到两个业务和独立导出，修前/修后真实浏览器几何、截图与受控版本升级记录见 reports/2026-12-03-SELECT-ALIGNMENT.md。初次独立实验快照保留，未用新快照覆盖历史证据。


## 当前验收结论

番茄钟、学习任务页和夜读掌机样板的验收及 V1 可用范围见 [V1 状态](reports/V1-READINESS.md)。以下保留早期工程验证记录。

早期焦点补测见 reports/2026-12-03-ENGINEERING-FOLLOWUP.md；严格焦点闭环仍待验证。该报告中的 npm 连接阻塞已在本轮解除，最新安装与类型检查结论见 reports/2026-12-03-TYPECHECK-INSTALL.md。

本轮：主工程 39 项 Node、24 项 DOM 和独立任务示例 18 项，共 81 项通过。主源码为 candidate.5，第二业务 vendor 仍固定 candidate.4。

## P09 严格类型补测

执行 `npm run typecheck:task-manager`。第二业务现已启用 strict、strictTemplates、checkJs，独立安装、19 项测试、构建和真实浏览器存档冒烟通过；当前总运行测试数 82。示例受控使用 candidate.5，原 candidate.4 验收 HTML 保存在 reports/accepted-artifacts。之前关于第二业务未严格检查的文字为历史记录，最新结论见 reports/2026-12-03-P09-STRICT-TYPES.md。P09 整体仍未完成。
