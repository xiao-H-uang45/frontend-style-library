# 类型检查与可复现安装验收 · 2026-12-03

工程：0.4.1-engineering.1。主风格包源码：0.1.0-candidate.5；独立学习任务示例仍使用冻结的 candidate.4。目标是补足主工程严格类型检查和可迁移安装证据，保留已确认外观及历史实验。

## 完成事项

- 官方 npm registry 本轮已可访问，精确锁定 vue-tsc 3.3.14 和 TypeScript 5.9.3。官方包元数据要求 TypeScript >=5.0.0。
- 新增 tsconfig.json，启用 strict、strictTemplates、noEmit；data-* 作为合法自定义数据属性处理。
- 修复偏好索引、Select 字符串到 Button 参数的安全收窄、番茄钟空数组/会话/设置字面量推导，以及测试输入元素类型。Button 补齐原生属性类型，运行时仍透传属性。
- 首次通过 --prefix 安装取得了完整依赖，但锁文件含外部临时路径。npm ci 实际拒绝该锁；保存失败输出并移出无效文件后，在真实工程目录用 npm 重新生成，没有手工拼接依赖图。
- 两份独立 package-lock.json 均已审计。新增 3 项 Node 回归，拒绝外部路径、链接依赖和根版本不一致。
- 旧 node_modules 链接移入 .local 留作回滚，再执行 npm ci 成功。学习任务示例复制至 /tmp 无父工程依赖的目录，独立安装、测试、构建与单文件导出通过。

## 实际验证

| 检查 | 结果 | 范围 |
| --- | --- | --- |
| npm run typecheck | 通过 | 主风格库、工作台、番茄钟及 TS 测试；TS 与 Vue 模板严格检查 |
| npm test | 通过 | 39 项 Node + 24 项 Vue/jsdom，共 63 项 |
| 独立任务示例测试 | 通过 | 18 项，合计 81 项；不含浏览器观测 |
| 两份锁文件审计 | 通过 | 主工程锁定 213 包、独立示例 132 包，包含可选平台包 |
| npm ci | 通过 | 主工程实际安装 183 包、独立示例 102 包；无外部工作区包链接 |
| 构建 | 通过 | 工作台、组件库、番茄钟、独立任务示例 |
| SSR 和依赖边界 | 通过 | npm run check:library |
| 数据和 Token 审计 | 通过 | npm run check、npm run check:pomodoro，范围沿用原报告 |
| 同依赖组件库构建比较 | 完全一致 | meadow.js、meadow.css 的修正前后 SHA-256 分别相同 |

证据位于 reports/engineering：typecheck-before.txt、ci-before-lock-fix.txt、root-ci.txt、task-ci.txt、tests-after.txt、task-tests-clean.json、runtime-type-patch-comparison.json、install-verification.json。npm ci 使用本轮从官方取得的包缓存，不等于每次空缓存联网下载。

## 范围及技术决定

- 实际运行仅 macOS arm64、Node 26.6.0、npm 11.18.0。声明 Node 范围按直接依赖 engine 交集设为 ^22.13.0 或 >=24.0.0；其他版本、系统及真正的新机器未实测。
- checkJs=false：JavaScript 模块内部未做严格静态检查。番茄钟 JS 增加了供 TS 使用的边界契约，并由已有运行测试覆盖；注释不是内部类型正确的证明。第二业务 JS 及冻结 vendor 不在主配置范围，严格迁移仍待办。
- candidate.5 是 Button 类型契约补丁，Tokens 数值、CSS、Dialog 行为不变，组件库 JS/CSS 构建字节一致。工作台合法按钮选项行为不变，异常字符串增加安全回退。
- 两个根目录已验收 HTML 未重新导出，仍代表各自记录的验收版本，不冒称 candidate.5。第二业务 vendor、首次独立输入和消费证据均未改动。
- 可选 fsevents 安装脚本没有另行放行，安装/构建/测试通过，不代表原生监听优化已验证。glob 弃用提示保留在原输出，本轮未执行依赖安全审计。
- BODY 焦点边界仍待定位。尝试读取 document.hasFocus 时，浏览器只读 DOM 接口未暴露该方法，未取得新结论，没有据此修改 Dialog。减少动效、完整键盘及其他浏览器仍未验收。

## 下一阶段

补齐第二业务严格类型覆盖、真实减少动效触发和浏览器焦点/兼容性证据，再评估 Verified/Stable。无需重复确认审美，保持 Candidate、productionReady=false。
