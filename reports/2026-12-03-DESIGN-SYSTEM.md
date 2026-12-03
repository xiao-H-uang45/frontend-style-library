# 设计规范与首批组件交付 · 2026-12-03

## 已完成事项与实际产物

用户在当前对话明确回复“按这版继续”。已将主视觉记录为“通用治愈田园 + 番茄业务主题”，并更新 profile、registry 与任务状态；不再要求用户重新选择风格。

| 产物 | 路径与访问 | 实现范围 |
| --- | --- | --- |
| 设计规范 | styles/pixel-art/DESIGN.md | 色彩、字体、空间、响应式、形态、动效、美术、业务隔离与变更边界 |
| Token 源与生成物 | styles/pixel-art/tokens.json / tokens.css | 61 个基础 Token、番茄业务覆盖及生成脚本 |
| 首批源码 | styles/pixel-art/components / blocks | 8 个基础组件 + 1 个业务无关 TimerDisplay，类型化参数/事件/插槽 |
| 独立库 | npm run build:library → dist-library/meadow.js / meadow.css | ESM 约 13 KB、CSS 约 11 KB，Vue 为唯一运行时外部依赖；可选字体单独引用 |
| 组件索引与用法 | component-index.json / USAGE.md | 逐组件版本、路径、API、状态、预览及验证边界 |
| 素材记录 | styles/pixel-art/assets-manifest.json | 原字节 Fusion Pixel 字体、哈希和全部 OFL 上游许可；场景不自动入库 |
| 可浏览工作台 | component-workbench.html | 自包含 HTML；主题/尺寸/状态参数、表单、Tabs、Dialog、进度、计时、代码示例与 Token |
| 自动检查 | reports/implementation-checks.txt / implementation-tests.txt / token-audit.json / library-build.json | 实际命令输出及明确范围 |

## 已验证结论

- Gallery 和独立组件库均成功构建。独立库不依赖研究图库、业务计时模块或 setInterval，并通过独立导入及 SSR 组合检查。这不是第二业务项目的复用验证。
- 10 项 Node 用例通过：3 项偏好与授权边界，7 项截止时间计时逻辑（跳帧、暂停恢复、重复开始、完成、重置及非法时长）。
- 15 项 Vue/jsdom 用例通过：组件 API、输入关联、mixed 状态清除、原生禁用、进度边界、Tabs 选择与焦点、Dialog 状态/不支持分支、TimerDisplay 动作、工作台参数接线等。
- styles/pixel-art/components.css 中 118 条需 Token 化的声明全部引用已定义 Token；仅适用于此 CSS 文件。原研究板 CSS、原样板 CSS、跨项目业务页及浏览器内部样式不在该分母里，不能由此声称 P09 全项目覆盖率已达标。
- 六组默认正文/辅助字/操作字/错误字配色均达到内部 4.5 数值检查阈值。对比度计算不等于完整无障碍验收，未覆盖叠加、所有状态、字体渲染和原生控件内部。
- 索引完整性、来源图片哈希与已确认方向记录检查通过。没有未验证的 Stable 组件。

## 当前技术决策与依据

1. 首批小组件采用原生 HTML / Vue + scoped namespace CSS。Dialog 使用原生 showModal；Select 用原生 select；Tabs 为有限横向自动激活模式。没有为小样引入 React、Tailwind 或游戏引擎。
2. Pixelium / Reka / shadcn-vue 的集成实验仍未完成，不把源码调查当作运行评估，也不宣称这些项目不适用。当前仅选择可在已有环境实测的最小实现；以后遇到复杂交互时重新比较维护成本。
3. V1 展示采用组件工作台作为有限替代方案：满足当前候选的参数、状态、主题、交互和调用片段展示；其接线已经过 DOM 测试。Storybook 尚未集成，不具备插件生态、完整故事导出、视觉回归或生产平台验收结论。
4. 字体作为可选资源，通用组件只依赖语义字体 Token；像素数字不替换长段中文正文。
5. 引入现有缓存的 Vitest / jsdom / Vue Test Utils / PostCSS 用于测试审计，依赖均显式列入 package.json；版本校验后仅在本项目创建链接，不改其他项目依赖。

## 未通过的验收与当前阻塞

- 浏览器视觉、桌面/移动截图、hover/pressed 外观、真实字体加载、Safari/Chromium 差异仍未验证。前序环境已拒绝本地监听及 file:// 自动导航，本轮未绕过，也未重复执行被拒绝的路径。
- jsdom 没有原生 dialog top layer，测试 setup 使用明确标记的 showModal/close 替身。因此 Dialog 焦点陷阱、背景 inert、真实 Escape 与 backdrop 未计为通过。
- TypeScript SFC 已由 Vite 转译；完整 Vue 模板类型检查工具未安装，不声明 vue-tsc 检查通过。
- 离线生成锁文件的第一个结果只包含本地缓存链接，已转存 reports/cache-dependency-lock.json 作为环境证据，不作为 portable package-lock 交付。随后在没有 node_modules 的独立目录尝试离线解析，报 ENOTCACHED（plugin-vue）；因此新机器全新安装与 portable lockfile 仍待联网验证。
- 离线 HTML 内联参考图，Gallery 仍有大 chunk 警告。独立组件库较小，两者不可混为同一生产包体积。
- P01 的多风格外部参考覆盖与 P02 第三方最小实跑仍有缺口。没有因为本轮新增组件就将这些旧问题标成完成。

## 阶段与资产状态

P03 的主视觉确认通过；P04 规范实现完成、渲染验收 pending；P05 仅首批工程候选试行。style=Candidate、component=Implemented，browserVerified=false、productionReady=false。没有升级 Verified / Stable。

P06 仅完成可选字体的许可及字节登记，未完成统一角色/建筑素材包。P07 完整番茄钟（记录、统计、资源联动）、P08 两个 Skill、P09 独立会话第二项目、P10 实际回流案例均未通过验收，也没有假报完成。

## 下一阶段任务与用户参与

先恢复受支持的浏览器验证路径，完成 1440px 与 390px 视口、真实字体、键盘、原生 Dialog 和关键交互证据；修正后再将组件升为 Verified，并逐步替换完整番茄钟业务页。新素材与第三方库仅在取得具体资源和运行证据后采用。

无需用户再次确认同一主视觉或逐个挑技术依赖。最终页面与正式资产的视觉验收仍需用户参与；这不等于每次代码修改都重新征求许可。

## 公开行为依据

- Vue v-model：https://vuejs.org/guide/components/v-model.html
- Tabs 键盘模式：https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- 原生 dialog：https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- Vitest：https://vitest.dev/guide/

上述公开资料用于确定实现契约，本地执行结果见独立报告；不把文档支持推断成当前组合已经由浏览器验证。
