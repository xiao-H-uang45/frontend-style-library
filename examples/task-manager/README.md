# 学习小径 · 学习任务管理器

直接用现代浏览器打开 `task-manager.html`。这是完整自包含页面，含 Vue、CSS、像素数字字体和第三方许可，不依赖 CDN。默认从空列表开始，任务保存在当前浏览器；浏览器禁止存储时会给出明确提示。

如果已有存档损坏、版本未知或无法读取，会保留原始记录，本次只在内存中运行。新增、编辑、完成与删除均不会覆盖该存档；页面会持续提示刷新或关闭后丢失本次修改。

## 功能

- 新建、编辑、完成/恢复、确认删除学习任务。
- 标题、课程、优先级、可选到期日期；日期格式为 `YYYY-MM-DD`，严格检查真实日期。
- 关键词（标题/课程）、课程、状态、到期时间组合筛选与重置。未来 7 天不含今天；逾期仅包含未完成任务。
- 全部任务完成比例、待完成/今日到期/逾期统计及课程进度。统计独立于列表筛选。
- 长中文完整换行、空列表/无结果、字段错误、存储错误、桌面和移动响应式与减少动效。

## 开发与验证

使用已链接的依赖，版本在 package.json 中固定。没有执行依赖下载。

```sh
npm test -- --reporter=default --reporter=json --outputFile=reports/tests.json
npm run build
npm run audit
```

`dist/` 是标准静态产物；`task-manager.html` 是脱机单文件。导出脚本保留 Vue MIT 及 Fusion Pixel OFL/上游字体许可于 `template#third-party-licenses`。DOM 测试明确使用原生 dialog 方法的状态替身，不能证明真实浏览器焦点陷阱、背景 inert、Escape、字体、断点或触屏体验。

## 风格消费

直接导入 `style-library/styles/pixel-art/index.ts`、Tokens、基础样式与字体。风格 `pixel-art`、变体 `meadow`、版本 `0.1.0-candidate.3`；7 类适用基础组件均复用。不修改库的组件、Token 或注册表，不引入番茄主题/奖励经济。功能性书本标记为原创 SVG，颜色来自 art tokens。

实现前计划在 `consumption-plan.json`，哈希、复用、Tokens、测试边界和能力回流建议在 `consumption-report.json`。真实浏览器检查与用户最终视觉验收待主会话完成。

## 可复现安装更新

已加入独立 package-lock.json。复制本目录至无父工程依赖的目录后执行 `npm ci`、`npm test` 和 `npm run build`，在 macOS / Node 26.6.0 已实测通过。vendor 仍固定 candidate.4；JS 业务尚未严格类型迁移。

## P09 严格检查与当前版本

业务 1.0.1-typecheck.1，风格 candidate.5；`npm run typecheck` 检查 src JS 内部、TS/Vue 模板、vendor 和类型回归。`npm ci`、19 项测试及构建在独立目录通过。初始与 candidate.4 的输入/报告均保留，见 style-upgrade.json。此前 vendor 固定 candidate.4、JS 未严格检查的说明保留为历史。

## P10 日期组件业务审核预览

源码接入已验证的 `SfDateInput`。原本用于交付的 `task-manager.html` 保存为既有版本，业务审核构建另行导出：

```sh
npm run build -- task-manager-date-review.html
```

候选来源和业务验收边界见消费报告中的 `dateInputIntegrationPreview`。
