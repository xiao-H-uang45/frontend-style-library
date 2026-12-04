# 使用夜读掌机

Vue 3 项目可从 `styles/night-handheld/entry.ts` 导入，它加载主题 Tokens 与组件样式。

- `NightHandheldFrame` 用 `label` 命名区域。默认插槽放可访问的屏幕内容。默认渲染统一的机身标识、指示灯和装饰按键。常规业务使用默认装饰。可选 `marking` 和 `footer` 仅用于明确需要特殊机身外观的变体。
- `NightMilestone` 接收 `title` 和可选 `description`。由应用计算何时显示。
- 通用按钮与进度控件复用风格库已有的 `SfButton` 和 `SfProgress`。本主题为这两个组件提供独立样式。
- 阅读页的夜景是应用内原创 CSS，图形与业务文案留在验证页，便于其他应用选择自己的内容。

组件化验证页位于 `apps/night-handheld-review/index.html`。
