# 实际验证记录（保留历史）

2026-12-03，工作目录为本项目目录。未启动服务、未调用浏览器、未安装依赖；仅使用预链接依赖。记录代表实现代理的单元/DOM/构建结果，最终浏览器结果由主会话另附证据。下表是首轮结果，后续边界复核和修正见文末，不能视为首轮已经覆盖所有问题。

| 命令 | 实际结果 |
| --- | --- |
| `node skills/style-consumer/scripts/inspect-style.mjs style-library pixel-art/meadow` | exit 1，Unknown style；索引中的 id 与 variant 是分开的 |
| `node skills/style-consumer/scripts/inspect-style.mjs style-library pixel-art` | exit 0，确认 pixel-art / meadow / 0.1.0-candidate.3，路径与版本可消费 |
| `npm test -- --reporter=default --reporter=json --outputFile=reports/tests.json` | exit 0，2 files passed，15/15 tests passed；最终运行 987ms |
| `npm run build` | exit 0，34 modules transformed；Vite build 125ms；自包含页面 1,038,073 bytes |
| `npm run audit` | exit 0，复用 7/7，应用 Token 142/142，0 violations，0 重复原生通用控件 |

构建输出为 `dist/index.html`、`dist/assets/style-BhNXktti.css`、`dist/assets/index-ClJeOYbb.js` 与根目录 `task-manager.html`。单文件已包含字体数据 URL、Vue 运行时、全部应用代码和 CSS；导出脚本检查不遗留外部运行时资产。Vue MIT、Fusion Pixel OFL 与三个上游字体许可嵌入 HTML 的非渲染 template。

测试覆盖验证、CRUD/取消/删除确认、完成与恢复、统计、关键词/课程/状态/四类到期筛选、组合筛选和重置、长中文和 HTML 转义、保存/重挂载恢复、损坏记录保留和存储写失败。原生 dialog 的 showModal/close 在 DOM 测试中使用明确标记的状态替身。删除后焦点移向新增入口的应用逻辑有 DOM 断言；真实模态焦点陷阱、背景 inert、Escape 和触屏行为仍待浏览器确认。

开发过程修正了两个环境差异：实际预装 Vite 为 8.1.5，因此使用内置 OXC minifier；Node 25 的 localStorage 与 Vitest 全局别名冲突，测试显式选择 jsdom 原生 Storage。未把这些替代环境结果计为浏览器通过。npm 输出已有环境 `http-proxy` 配置警告，不影响上述 exit 0 结果。

真实桌面/移动截图、字体加载、长内容视觉溢出、减少动效与人工视觉验收：本代理均未执行，消费报告保持 not-run / pending。

## 后续边界复核与修正

首轮 15 项测试的原始 JSON 已保存为 `reports/tests-initial.json`。首轮损坏存档测试仅断言挂载时不覆盖，并允许用户首次新增后重新保存，因而未覆盖应当保留原存档的行为。

优先级实际复现：`priorityNames.toString` 的类型是 `function`，`priorityNames.__proto__` 的类型是 `object`，但两者 `Object.hasOwn` 均为 false。当前源码在首轮开发中已经改用 Object.hasOwn，因此现有校验正确返回“请选择有效的优先级。”；本轮为 `toString`、`__proto__`、`constructor` 增加明确回归，并确认这些优先级的存档也被拒绝读取。本轮不需要再次改动优先级校验。

存档实际复现：在修正前运行新增回归，18 项中 15 passed / 3 failed，exit 1，证据为 `reports/tests-boundary-before-fix.json`。坏 JSON 和未知 version=2 存档在首次新增后被覆盖；已存在但为空字符串的存档被误判为没有存档。

最小修正只涉及应用存储逻辑：不存在的存储键用 `raw === null` 判断；读取或校验失败返回 persistenceBlocked，锁定本次挂载的持久化。后续新增、编辑、完成、删除均在内存中生效，不调用写存储。持续警告明确说明原始记录未覆盖、本次仅内存运行、刷新或关闭会丢失本次修改；操作播报也明确写“仅保留在本页内存”。

| 修正后命令 | 实际结果 |
| --- | --- |
| `npm test -- --reporter=default --reporter=json --outputFile=reports/tests.json` | exit 0，2 files passed，18/18 tests passed；987ms；3 类存档在全部 CRUD 后逐字节保留 |
| `npm run build` | exit 0，34 modules transformed；137ms；自包含页面 1,038,247 bytes |
| `npm run audit` | exit 0，复用 7/7，Token 142/142，0 violations，0 重复通用原生控件；测试 18/18 |

CSS 未改，CSS 产物仍为 `style-BhNXktti.css`；库文件与视觉保持不变。重新生成的 JS 为 `index-CSBGXvFr.js`。主会话报告了单独执行的浏览器检查，本代理没有复述为自己执行通过；本轮修正的直接证据是上述 DOM 回归及构建。
