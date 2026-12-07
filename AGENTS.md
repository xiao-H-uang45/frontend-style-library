# Frontend Style Factory

本仓库区分研究参考、设计规范、可复用组件、生产素材和业务模板。按本任务范围选用项目内规范：

- 建设新风格或扩展通用能力：读取 skills/style-builder/SKILL.md。
- 在新业务项目中消费现有风格：读取 skills/style-consumer/SKILL.md。

先读 registry.json 和 reports/status.json 判断版本、人工验收及实际验证范围。用户已验收 Meadow 的主视觉、像素破口按钮、蓝灰倒计时、青绿进度及完整番茄闹钟；修正后的学习任务管理器也已获单独验收，证据见 registry.json。既有确认无需重复索取；未执行的发行检查继续保留。

优先复用索引中的组件，不把业务状态、时钟、存储或奖励写进视觉组件。不要为单页直接改已验收 Tokens 或 vendor；缺失能力写候选回流单。不要将研究图片作为生产贴图，保留字体许可。

更新状态须有证据。构建、DOM 测试、真实浏览器、截图、人工验收分开记录；未跑/跳过不算通过。Candidate、Implemented、Verified、Stable 不因一次命令成功而自动晋升。

每次交付明确标注 P01–P10 中对应的阶段编号、当前完成的子任务及剩余事项。子任务通过不得写成整个阶段完成。面向用户优先使用简单直白的说明。

常用验证：npm test、npm run check、npm run check:pomodoro、npm run build:library、npm run check:library。仅运行与变更相关的检查；依赖实际安装后才使用构建命令，不能把缓存链接视作新机器安装已验证。

V2.0.0 组件工厂已正式发行并与 V1 零中断共存：V2 资产索引位于 `v2/registry.json`（`schemaVersion: 2`），含 10 件 `core/` 模具、2 件 `night-handheld` 硬件扩展及 `pixel-art` / `night-handheld` V2 风格包（均为 `2.0.0 Stable`，`productionReady: true`；`soft-aura` 保持 `Draft` 实验对照，不得自动晋升）。新业务消费 V2 使用 `node factory/sync-consumer.mjs init ... --require-stable` 同步至只读 vendor 目录并由 `style-lock.json` 校验；V2 常用检查为 `npm run v2:tokens:check`、`npm run v2:registry:check`、`npm run v2:audit`、`npm run v2:test`、`npm run v2:typecheck:apps`、`npm run v2:verify:apps`。任何 V2 变更都不得破坏 V1 根 `registry.json`、`reports/status.json` 或 V1 路径。

当前项目内规范可通过明确路径读取；个人技能目录安装状态以 reports/skill-test-cases.json 为准，不默认已经全局安装。
