# 组件能力与来源矩阵

标记 S：本轮实际读取选定组件源码；T：仓库树有同名实现文件，未逐个源码审计；—：未确认/无适用组件。全表均无第三方运行验证。矩阵与 repositories.json 中的路径相互对应。

| 组件 | NES.css | 8bitcn | Pixelact | Pixel-UI | Pixelium | shadcn-vue | Reka | 计划策略 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Button | S | S | S | S | S | T | — | 确认视觉后，原生 button + Tokens 自主实现；先实跑 Pixelium 评估是否值得封装 |
| Panel / Card | 待核 | T（card） | T（card） | T（Card） | T（card） | T（card） | — | 简单容器自主实现，保留布局插槽；不引入仅为一层边框的依赖 |
| Input | T | T | T | T | T | T | — | 原生输入按 Tokens 封装，错误与焦点状态实测 |
| Checkbox | T | T | T | 待核 | T | T | T | 先对比原生与交互原语，支持键盘与 indeterminate 后定案 |
| Select | T（原生样式） | T | T | 待核 | T | T | T | 复杂选择优先 Reka / shadcn-vue 封装；移动端比较原生 select |
| Dialog | T（CSS） | T | T | 待核 | T | S | T | 键盘、焦点恢复、关闭行为先最小运行验证，禁止只抄外观 |
| Tabs | — | T | 待核 | 待核 | T（tab-panel，API 待核） | T | T | 复杂交互原语封装候选，明确箭头键操作 |
| Progress | T | T | 待核 | T（docs） | T | T | T | 简单进度采用原生语义与 CSS Tokens，自主实现 |
| Timer | — | — | — | — | — | — | — | 自主实现业务无关计时核心，视觉 Block 仅接收剩余秒数及事件 |
| TaskCard / TaskList | — | — | — | — | — | — | — | 自主组合基础组件；任务存储、排序规则属于业务层 |
| ResourceBar / Achievement | — | T（部分 gaming blocks） | — | — | — | — | — | 先做轻量业务演示；只将证明确有复用价值的视觉 Block 候选回流 |
| Inventory / 成长世界 | — | T（部分 gaming blocks） | — | — | — | — | — | 暂不采用，待真实需求，不为凑数建设 |

矩阵 T 表示存在文件而不是功能完整，目录名相似也不代表 API 一致。重名项目 Pixel-UI 已明确锁定为 maomentai817/pixel-ui；Pixelium 是另一个候选，不混淆其许可或能力。

## 最小验证实验（P03 确认后，先于大量组件工作）

1. 从 Pixelium 只选 Button 与 Dialog，用确认的调色与字体完成对照页。记录依赖版本、原始许可、图标/字体是否引入、构建大小与全局副作用。
2. 对照原生 Button + Tokens、Reka Dialog；记录代码量、样式控制能力、中文排版、键盘焦点和移动视口。
3. 在 Chromium 与用户常用 Safari 分别渲染，查看普通/禁用/加载/焦点状态。若底层依赖 worklet/canvas，验证缺失时是否仍可读可操作。
4. 通过实际结果选择“封装”或“自主实现”，不能用 README 或组件数量决定。

此时不要求用户拍板每个依赖；普通集成由 AI 做实验后决定。只有发生核心视觉或整体框架重大改变时请求用户参与。
