# Frontend Style Factory

个人前端风格资产流水线。工程版本 0.4.0-implementation.1；首个风格 Meadow Pixel Art 为 0.1.0-candidate.4。

2026-12-03 用户已确认田园番茄方向及按钮/配色基线。完整番茄业务模板已实现，复用九类组件；22 项 Node、24 项 DOM 测试及独立构建通过。已用真实浏览器验证计时、刷新、一次完成记账、原生弹窗与桌面/移动布局。完整番茄业务已获人工验收。两份项目内规范已独立调用；第二个学习任务管理器已完成，18 项业务测试与桌面/移动检查通过，修正版也已获人工验收。个人技能目录安装及部分完整验证仍未完成。

## 最新审美反馈 · 2026-12-03

用户已在对话明确回复“按这版继续”。确认记录见 reports/preference-profile.json，本轮工程交付见 reports/2026-12-03-VISUAL-REFINEMENT.md。

## 本轮审阅

打开 component-workbench.html 查看参数、状态、主题、交互、调用片段及 Tokens。tomato-meadow-preview.html 保留已确认的业务样板，pixel-style-board.html 保留原始风格候选。页面、字体和参考图已内联。
本轮已实际启动并检查本地番茄应用。使用 `npm run dev:pomodoro` 打开打印的成功地址，或打开自包含 `pomodoro.html`。完整交付与限制见 reports/2026-12-03-POMODORO.md。

查看 reports/2026-12-03-VISUAL-REFINEMENT.md 获取当前阶段结论。reports/STAGE-DELIVERY.md 是首轮历史记录。

## 运行

```sh
npm install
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

当前环境无法访问 npm。可执行 `node scripts/use-workspace-deps.mjs` 校验并链接同一工作区已有的确切依赖版本，不修改来源项目，也不把链接放进交付包。缓存模式未能产生可迁移 lockfile；新机器首次联网后仍需安装验证，不使用 npm ci。

## 资产边界

- references/pixel-art：来源、授权与研究资料，不是可分发生产素材。
- apps/gallery：审美对比与研究浏览原型，不是正式番茄钟产品。
- styles/pixel-art：规范、Tokens、候选组件、用法、许可与索引。当前无 Verified / Stable 资产。
- examples/pomodoro：独立番茄业务页面、纯函数模型、存储及原创场景；不注册业务逻辑为通用组件。
- reports：任务状态、技术决策、阶段证据、风险与问题。
- skills：两份项目内开发规范已封装并独立调用；个人目录安装仍未完成。

来源状态分为公开资料、源码、实际运行、AI 推断、待验证。GitHub 最后 push 时间仅是维护线索，不代表发布质量。

组件工作台仅作为 V1 独立预览的有限替代；Storybook 尚未集成，DOM 测试与源码审计不代替浏览器或人工视觉验收。


## 跨项目验证

打开 task-manager.html，或运行 npm run dev:task-manager。源码和独立输入快照在 examples/task-manager；npm run test:task-manager 运行业务测试。跨项目范围、18 项测试、7/7 复用、独立审计与未运行部分见 reports/2026-12-03-CROSS-PROJECT.md。项目内两份开发规范由 AGENTS.md 路由，个人目录安装状态单独记录。


下拉箭头布局修正（candidate.4）已同步到两个业务和独立导出，修前/修后真实浏览器几何、截图与受控版本升级记录见 reports/2026-12-03-SELECT-ALIGNMENT.md。初次独立实验快照保留，未用新快照覆盖历史证据。


## 当前验收结论

番茄钟与修正后的学习任务页均已由用户验收。当前可用范围、调用入口和未完成的发行条件见 reports/V1-READINESS.md；保持 Candidate，不自动标记整个 V1 完成。

工程补测与当前阻塞见 reports/2026-12-03-ENGINEERING-FOLLOWUP.md；两个业务弹窗的完整控件序列已观察，严格焦点闭环仍未通过，类型检查/干净安装受官方 npm 连接失败限制。
