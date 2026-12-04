# 变更记录

## 0.1.0-candidate.7 · 2026-12-04

独立发布 SfDateInput 0.1.0 Stable。公开入口为 `SfDateInput` 命名导出；组件源码与通过真机验收的实现字节一致，其他组件及 Token 值继承 candidate.6。

## 0.1.0-candidate.6 · 2026-12-04

SfDialog 按 Tab 或 Shift+Tab 跨过首尾时，焦点回到弹窗另一端。中间控件顺序和背景隔离继续由原生模态处理。番茄钟设置已在内置浏览器和 Safari 验证；任务示例及既有验收 HTML 保留各自原版本。

## 0.1.0-candidate.5 · 2026-12-03

SfButton 补齐原生 ButtonHTMLAttributes 的公开类型，使用 @vue-ignore 维持原生属性透传的运行语义；未新增运行时 props。Tokens 数值、CSS、交互与视觉不变。严格 Vue/TypeScript 检查及同依赖构建比较见 TYPECHECK-INSTALL 报告。第二业务仍冻结使用 candidate.4，不自动改 vendor 或覆盖历史消费证据。

## 0.1.0-candidate.4 · 2026-12-03

修复表单字段被外层 Grid 拉伸后，下拉箭头按变高的 wrapper 居中而偏移的问题。字段内部按起点排布；原生 select 使用 block 消除行内基线空隙。Input/Select 的共享布局版本升到 candidate.4，API、Tokens 数值和配色不变。记录真实浏览器修前/修后几何及回归证据；不自动晋升 Stable。

## 0.1.0-candidate.3 · 2026-12-03

- TimerDisplay 新增可选 startLabel，默认“开始专注”，用于休息、继续计时文案。事件、时间格式及默认外观保持兼容。
- 番茄主题增加六个 art Tokens，值提取自原审美样板，用于将原创场景从研究页面迁移到独立业务模板。
- 其余八个组件仍使用 0.1.0-candidate.2，已验收的按钮破口、倒计时蓝灰和青绿进度保持原值。无破坏性迁移步骤。
- 包状态保持 Candidate；不因业务代码完成而晋升 Stable。candidate.2 的用户视觉验收保留原始范围；最终业务页面需独立验收。

## 0.1.0-candidate.2 · 2026-12-03

按钮采用正交像素破口；倒计时 #4c657b、进度 #577f78 与底轨 #e1e9e4 独立于番茄主题。用户已回复“验收通过”。
