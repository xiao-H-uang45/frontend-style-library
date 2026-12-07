---
name: style-consumer
description: 在新业务项目中使用现有前端风格库，加载设计规范、复用组件及授权素材，完成页面并审计视觉一致性、版本和新增能力。新风格建设使用 style-builder。
---

# Style Consumer

让新业务复用已验收的风格资产，不依赖前一项目的对话与临时代码。同时兼容 **V1 存量风格包（`schemaVersion: 1`）** 与 **V2 标准化组件工厂（`schemaVersion: 2` + `sync-consumer` + `style-lock.json`）**。

## 发现与适配

定位用户指定的风格库根目录；未给路径时先查当前项目 `registry.json`（或 `v2/registry.json`）与依赖，不预设作者机器路径。执行只读检视脚本：

```sh
# V1 存量索引（默认读取 registry.json）
node <本 Skill 目录>/scripts/inspect-style.mjs <风格库根目录> <style-id> [--require-stable]

# V2 组件工厂索引（显式指定 --registry v2/registry.json，或待收口后直接自动识别 schemaVersion: 2）
node <本 Skill 目录>/scripts/inspect-style.mjs <风格库根目录> <style-id> --registry v2/registry.json [--require-stable]
```

`style-id` 使用 `registry.styles[].id`（例如 `pixel-art`、`night-handheld`）；`meadow` 是细分 `variant`，不要将 `pixel-art/meadow` 直接作为 id 传入脚本。

- **V1 模式（`schemaVersion: 1`）**：读取返回的 `DESIGN.md`、`tokens.json`、`component-index.json`、`USAGE.md`、`assets-manifest.json` 与验收范围；核对版本、路径与源码指纹。
- **V2 模式（`schemaVersion: 2`）**：读取返回的 `runtimeContract`（如 `vue`、`reka-ui` 依赖范围）、风格元数据（`themeClass`、`businessThemes`、生命周期与 `productionReady`）、可继承的全部 `core.components` 与 `core.blocks`、该风格专属 `extensions`（如 `NightHandheldFrame`、`NightMilestone`）、以及全量 SHA-256 核验计数。

Vue SFC 需要 Vue 3（V2 选中 Reka UI 封装件如 `SfDialog`、`SfTabs` 时还须安装 `reka-ui`）；React 等异构项目不能直接导入，先说明技术差距。

优先使用 `Stable` 或用户明确验收范围内的资产。`Draft` / `Candidate` / `Implemented` 仅在用户明确认可的验证范围内使用并如实记录局限；要求生产稳定发行时加 `--require-stable` 检查，不擅改状态。已有确认继续有效，无须重复询问。不适配时说明依据，不未经确认切换核心视觉。

## 实现前冻结

写 `consumption-plan.json`：业务需求、关键交互、风格及版本、组件需求到现有 `core.components` / `core.blocks` / `extensions`（或 V1 `component-index.json`）的映射、适用通用组件统计分母、业务专用块与缺失能力。新能力说明现有组件为何不能满足。

只使用实际需要的组件，不为复用率强加 Timer/Inventory，也不删需求提高比例。业务块通过导入基础组件组合，不复制已有按钮、输入框、面板或样式。

## 实现约束

- **V2 源码受控同步（推荐新项目）**：
  - 使用 `factory/sync-consumer.mjs init` 按需拉取目标风格、所需 `--components`（自动展开 `internalDeps`，如拉取 `SfDialog` / `SfTimerDisplay` 自动补齐 `SfButton`）、`--extensions`、`--accent` 与 `--with-fonts` 至只读同步目录（如 `src/vendor/style-factory`），同步产出聚合入口 `index.ts`、`style.css`、`THIRD_PARTY_NOTICES.txt` 与不含宿主机绝对路径的 `style-lock.json`；
  - 后续增量追加用 `sync-consumer add`，查上游变化用 `sync-consumer diff`，受控升级用 `sync-consumer update`；
  - 消费项目**严禁手工修改只读同步目录内任意文件**；任何本地篡改都会在 `sync-consumer verify --lock <path> --json` 与 `update` 阶段被 SHA-256 立即拦截；缺失通用能力一律走《Candidate 回流单》。
- **V1 存量消费方式（兼容既有业务）**：
  - 导入现有组件入口、`tokens.css`、`components.css`，按需导入 `fonts.css` 并保留字体及上游许可；可复制整个风格目录并记录源版本、导入位置及 SHA-256，不改 vendor 中的组件或 Token。
- **样式与边界规范**：
  - 根容器挂载规范主题类（V2 使用 `.sf-theme.sf-theme-<id>` + `data-sf-theme="<id>"`，按需叠加 `data-sf-accent="<accent>"`；V1 沿用对应主题类），禁止污染 `:root`；
  - 用注册 `--sf-*` Tokens 写应用样式，核对 `DESIGN.md` 的字体、边框、破口、阴影、间距、动效与栅格；业务强调色不得覆盖受保护的计时、进度、焦点与错误色；
  - 业务状态、数据、时钟、奖励和存储留在应用层；继续使用组件的禁用、错误、焦点与键盘接口，不把原生 API 的测试替身当浏览器验证；
  - 只用有授权的生产素材；不从 `references/` 复制贴图，不强行给其他业务加番茄或游戏奖励；业务专用块留在应用，不强行入库。

## 验证与交付

1. V2 消费项目须先运行 `node factory/sync-consumer.mjs verify --lock <app>/style-lock.json --json`，证明只读同步区零篡改、许可文件齐全、所需 `vue` / `reka-ui` 依赖已声明；
2. 执行构建和冻结交互，实际渲染桌面/移动，检查空数据、长中文、错误、禁用、焦点与减少动效；记录与规范的差异及修正；未跑、基础设施失败、模拟测试分别说明，不能写通过；
3. 按 [report-contract.md](references/report-contract.md) 输出 `consumption-report.json`，纳入版本、`style-lock.json` 与源文件哈希、复用率及口径、Token 覆盖与豁免、重复实现、授权、交互、视觉证据、业务新增和回流建议。完成页面后提交用户最终视觉验收，不把另一业务的确认当成本次验收。

独立实验只读本 Skill、风格索引、设计规范、组件、同步工具和素材，不读第一业务实现、历史对话或临时诊断。普通业务开发不额外限制用户提供的业务代码。
