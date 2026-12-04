# V1 当前可用范围

更新：2026-12-04。工程 0.4.1-engineering.1；主库为 Meadow 0.1.0-candidate.7，学习任务示例继续使用已验收的 candidate.6。用户已确认主视觉及两个业务的原始视觉基线。当前保持 Candidate、productionReady=false，不宣称整个 V1 或 P09 完成。

## 阶段与入口

| 阶段 | 当前可用资产 | 证据和边界 |
| --- | --- | --- |
| P01–P03 | pixel-style-board.html、六类候选及 Meadow 确认 | 原始来源、反馈、人工确认；部分研究资源仍有缺口 |
| P04–P05 | styles/pixel-art、component-workbench.html、十类组件和 Tokens | 独立构建、SSR 及通用工程测试；主库/工作台/番茄钟/TS 测试严格检查 |
| P06 | 授权字体和原创业务美术 | manifest、哈希、许可；不是全种类素材包 |
| P07 | pomodoro.html、examples/pomodoro | 功能、存档、统计、桌面/移动与人工验收 |
| P08 | skills/style-builder、skills/style-consumer | 项目内独立调用；个人目录安装、桌面发现及新会话消费检查通过 |
| P09 | task-manager.html、examples/task-manager | 独立会话开发、7/7 复用、19 项业务测试、15/15 关键场景、严格 JS/TS/Vue 检查、隔离安装及构建 |
| P10 | 日期输入候选、生命周期流程 | 日期输入走通 Draft→Candidate→Implemented→Verified→Stable，并已导出 |

## P09 · 12 月 3 日严格类型子项（历史记录）

详见 2026-12-03-P09-STRICT-TYPES.md。本子任务完成，P09 整体未完成。

- 主工程 39 项 Node + 24 项 DOM，第二业务 19 项，共 82 项运行测试通过。类型回归与浏览器观察不计入该分母。
- 第二业务启用 strict、strictTemplates、checkJs，覆盖业务 JS 内部、App.vue、当前 vendor 和类型回归。主工程根配置仍为 checkJs=false，不能说全仓库 JS 都严格检查通过。
- 两个工程均有独立锁文件，同平台隔离依赖安装、测试和构建通过。实际平台仅 macOS arm64、Node 26.6.0、npm 11.18.0。
- 示例消费已发布 candidate.5 类型补丁。33 个供应文件中 9 个受控升级，差异和原文件保留；最初独立实验与 candidate.4 计划/报告没有被覆盖。
- 页面模板、应用 CSS 与 Token 数值不变，构建 CSS 字节相同。真实浏览器验证空页、必填错误、新增、完成和刷新存档；不是完整浏览器验收。
- 当前 task-manager.html 是实际验证的新构建。旧人工验收 HTML 保存在 accepted-artifacts/task-manager-candidate4.html，旧哈希不变。没有将旧确认改写为新版本用户确认。
- 组件复用仍为 7/7。原 238/238 应用+共享 CSS/SVG Token 审计口径保留，CSS/模板未变，不扩展为全仓库覆盖率。

## 尚未完成

| 阶段 | 缺口 | 通过条件 |
| --- | --- | --- |
| P05 / P09 | 减少动效覆盖 | Safari 已验证两页按钮；扩大组件或平台时分别验证 |
| P05 / P09 | 更多组件、浏览器与设备 | 两页已验证双向焦点循环；任务页完成 15/15 冻结场景。真机触控待补 |
| P05 / P09 | 跨平台安装 | 其他操作系统、Node 版本和真正新机器另行运行 |
| P01 / P02 | 部分来源与第三方包实跑 | 取得证据或明确终止采用 |
| P08 | 新风格完整生产 | D＋C 原型已获视觉验收。night-handheld 0.1.0-implemented.1 的首个 Vue 样板已通过构建及浏览器关键操作，待人工核对组件版及第二业务复用验证。见 reports/skill-runs/builder-reading/reports/BROWSER-REVIEW.md |

当前无新审美选择阻塞。普通技术补测继续由 AI 处理，子任务通过不会自动升级整个阶段或 Verified/Stable。

## 新项目调用

让 Coding Agent 读取项目 AGENTS.md 或 style-consumer，并提供风格库根目录、业务需求和目标路径。风格 id 为 pixel-art，variant 为 meadow。先冻结需求映射，再复用组件并输出消费报告，不将番茄时钟/奖励逻辑带入无关业务。

任务见 TASKS.md。近期报告：TYPECHECK-INSTALL、P09-STRICT-TYPES、SELECT-ALIGNMENT、CROSS-PROJECT。早期依赖不可获取、第二业务未严格检查或仍固定 candidate.4 的描述是历史状态，以后续证据及本文件为准。

## P05 / P09 · 12 月 3 日浏览器阻塞（已解除）

见 2026-12-03-P05-P09-BROWSER-BLOCKERS.md：已确认末尾 Tab 时文档失焦，而不是仅凭 BODY 推断背景获焦。具体宿主控件未观察。Safari 控制因电脑操作权限未授予而失败；当前浏览器仅提供 visibility/viewport，没有媒体模拟，实际减少动效条件仍为 false。生产组件、业务 HTML 均未改，阶段不记完整通过。需要可操作的第二浏览器与实际减少动效测试条件后继续。

## P05 / P09 · 2026-12-04 Safari 复验

Safari 权限已验证。学习任务弹窗的 Option+Tab 可遍历各控件，末尾继续按键未直接回到首按钮；键盘打开后 Escape 可返回触发按钮。仍待完整焦点循环、反向路径、背景交互及开启减少动效后的验证。前次 Safari 权限阻塞为历史记录。详见 2026-12-04-P05-P09-SAFARI.md。

## P05 · 弹窗首尾修正

番茄钟设置在内置浏览器和 Safari 通过双向首尾循环与 Escape 焦点返回，主库为 candidate.6。P09 冻结示例仍为 candidate.5。完整背景隔离与实际减少动效仍待验证。详见 2026-12-04-P05-DIALOG-FOCUS.md。

## P05 / P09 · 弹窗与减少动态效果

学习任务已升级至 candidate.6，严格类型检查、19 项测试和导出通过。两个浏览器验证双向键盘循环和 Escape，内置浏览器验证任务页背景搜索框隔离。Safari 对两个交付页实测按钮过渡 0.1s → 0s → 0.1s。详见 2026-12-04-P05-P09-DIALOG-MOTION.md。

## P09 · candidate.6 关键场景

15/15 冻结场景通过。桌面 1280×900 和窄屏 390×844 的长中文任务无横向溢出。Safari 证据覆盖同一构建的弹窗键盘和抽样减少动效。原人工视觉验收保留在 candidate.4 档案，当前风格包仍为 Candidate。详见 2026-12-04-P09-CANDIDATE6-MATRIX.md。

P10 日期组件业务接入与兼容证据见 2026-12-04-P10-TASK-DATE-INTEGRATION.md。

P10 日期组件第二业务复用见 2026-12-04-P10-POMODORO-DATE-REUSE.md。

P10 真机复测包已准备并通过文件完整性及本机 HTTP 校验。iQOO 13 自带浏览器触控验收通过，见 2026-12-04-P10-MOBILE-QA.md。

P08 两份技能已链接到用户目录，Codex 桌面环境检出两项安装。独立 Git 目录通过已安装路径运行消费脚本并复用稳定日期组件，构建和 jsdom 日期交互通过。用户随后在新会话显式调用消费技能，并回传截图，返回稳定版日期组件 0.1.0、Meadow 0.1.0-candidate.7 及索引与源码哈希一致。截图未显示工作目录，跨目录复用以独立 Git 目录实跑为证。详见 skill-test-cases.json。
