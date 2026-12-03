# P09 · 学习任务管理器严格类型检查

状态：**本子任务完成；P09 整体仍有验收项未完成。**

简单说：这轮给任务、表单、筛选和存档读取补上了明确的“数据规格”，让编译器提前发现传错数据的问题。页面外观与原有业务需求保持一致。

## 输入与实施

- 基线提交 1683abb，业务版本从 1.0.0 升至 1.0.1-typecheck.1。
- 最初严格检查实际失败，诊断见 p09-typecheck/before.txt。问题包括隐式 any、错误对象字段、焦点元素类型及旧按钮属性契约。
- App.vue 使用 TypeScript；tasks.js 保持 JavaScript，通过 JSDoc 和 checkJs=true 对内部实现检查。启用 strict、strictTemplates，没有关闭未知属性检查或用生产代码中的 any 绕过诊断。
- JSON.parse 的返回值按 unknown 处理，先核查对象、字段、日期、优先级及重复编号，再作为任务使用。异常存档保持原字节，后续仍只在内存操作。
- 增加类型回归用例：非法日期参数、缺失 Storage 接口、不完整筛选参数、非法按钮 variant 必须被编译器拒绝；原生 form、aria-label、键盘事件属性必须可用。@ts-expect-error 仅用于这些故意错误的测试，匹配不到错误时检查会失败。

## 受控依赖升级

消费上一轮发布的 candidate.5 类型补丁，不在业务中临时修改通用组件。33 个原始供应文件中 9 个有版本/类型/文档变化，其他文件不变；差异哈希见 examples/task-manager/style-upgrade.json。

初始独立实验记录未改动。candidate.4 的计划、资源清单、消费报告、升级记录另存 *.candidate4.json；变更前的 9 个源文件保存在 p09-typecheck/vendor-candidate4。首次实验仍是独立输入，后续工程升级不冒称“从未改过供应文件”。

## 实际验收证据

| 检查 | 结果 | 范围 |
| --- | --- | --- |
| 严格类型检查 | 通过 | src JS/TS、App.vue 脚本和模板、当前 vendor TS/SFC、类型回归用例 |
| 独立 npm ci | 通过 | /tmp/style-factory-p09-strict，无父工程 node_modules；安装 117 包，锁定含可选平台包共 147 包 |
| 独立业务测试 | 19/19 通过 | 原 18 项 + 异常 JSON 字段与存档原字节保护 |
| 独立构建和单文件导出 | 通过 | 自包含 HTML，字体及许可保留 |
| 锁文件审计 | 通过 | 精确版本、官方来源、完整性、路径和无外部链接 |
| 页面模板/应用 CSS/Tokens 数值 | 未变 | source-comparison.json；模板 SHA-256 相同 |
| 构建后 CSS | 字节完全相同 | 升级前后均为 9e14d57fdda703ec113cc7b36aa41007671e089d8bff3e43c5ca05b56c7ecfc5 |
| 真实浏览器冒烟 | 通过所列场景 | 空页面、必填错误与焦点、中文任务和优先级保存、完成统计 100%、刷新后仍为 100% |

证据在 reports/p09-typecheck：tests.json、clean-install.txt、source-comparison.json、browser-smoke.json。上轮通用工程 63 项未改动，本轮第二业务 19 项，当前自动化总数 82；类型回归和浏览器观测不加进这个运行测试分母。

浏览器勾选操作的驱动返回一次超时，但紧接的 AX 观察明确显示“已完成”和 100%；刷新后仍为 100%。未重复勾选，也未将驱动超时隐藏为命令成功。实际业务效果与刷新存档由后续观察确认。

## 交付与版本边界

- 当前 task-manager.html 与 examples/task-manager/task-manager.html 已更新为实际检查的构建，SHA-256：544701a71e91ba1f849bd3c62e00ffd2c31b468c4b1388f4de5fbe68c9c68096。
- 原先用户验收的 candidate.4 HTML 原样保存在 reports/accepted-artifacts/task-manager-candidate4.html，SHA-256：27b2a3b69d4cb7664e902726ea21847aaa37851d7e4ff363b7926d037e898184。
- 保留原始人工验收范围，没有伪造新版本的用户确认。本轮复用同一视觉基线：模板、CSS、Tokens 及实际渲染未发现新的样式变化，当前无需重新选择审美方向。
- 通用组件复用仍是 7/7，没有新增或重复实现组件，没有修改原业务需求。

## 未完成项与下一步

P09 仍待真实减少动效触发、完整焦点边界和跨浏览器验证；同平台独立目录不等于其他系统/Node 版本已验证。保持 Candidate、productionReady=false。P05 的通用组件兼容性补测也仍未完成。本子任务无需用户额外决策。
