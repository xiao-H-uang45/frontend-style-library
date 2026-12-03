# Phase 01–02 首轮调研

核查日期：2026-12-02。结论层级：P=公开资料，S=已阅读关键源码，T=仓库树有对应文件，R=实际运行。项目宣称的覆盖率与无障碍能力，不升级为 R。

## 来源覆盖与视觉采集

本轮建立 19 条来源资料及 6 条图片记录。图片均来自 Ninja Adventure，具有同一美术体系，但不能代表六个像素风分支已经拥有充分外部参考。

| 平台 | 实际操作与结果 | 图像及权限处理 |
| --- | --- | --- |
| GitHub | 检索并读取 7 个仓库元数据、树及关键源码/许可 | 本地保存树摘要、blob 哈希与 MIT 片段；未复制 Pixel-UI 无明确许可源码 |
| itch.io | 读取 Sprout Lands、Ninja Adventure 官方页 | Ninja 页面浏览器观察并导出；6 张内容参考 + 2 张栏目图，另保留原 GIF |
| Kenney | 读取 Pixel UI Pack 官方页：750 个文件、CC0 | 尚未下载完整素材包，不能确认其中具体尺寸和当前版本内容 |
| Lospec | 读取 ENDESGA 32 页面及作者信息 | 仅参考调色关系；示例作品授权未确认，不作为生产素材 |
| Dribbble | 打开 Vova Kondriianenko 的 Pomodoro Timer 页面 | 元数据及作者确认；原图尚未取得，不写视觉审阅结论 |
| Behance | 打开 Katy Bobyleva 的 UI Pixel art；另两条页面失败 | 可访问页也未取得图像，不虚构组件特征；受限项保留待核状态 |
| Figma Community | 搜索像素 UI；社区被 robots 策略阻止 | 未取得任何可核文件，不默认免费模板可商用 |
| Game UI Database | 检索并尝试打开，受访问限制 | 没有声称采集了游戏界面截图 |
| 商业产品 | 读取 Steam 官方 Spirit City / Chill Pulse 页面 | 产品功能仅为官方公开描述，没有购买/安装实跑；Spirit City 仅为氛围工具对照，不归类像素美术 |

全部原始 URL、作者、特征、类型、版权、图片路径和哈希见 references/pixel-art/index.json。下载结果见 download-receipt.json。生产素材注册为空。

## 已确认的工程差异

| 候选 | 核实内容与维护线索 | 复用判断（AI 决策） |
| --- | --- | --- |
| NES.css | P/S：CSS-only；按钮源码含 hover/focus/active/disabled；MIT；最近 push 2024-01-17 | 借鉴形态后以 scoped CSS 重实现。它不承担布局、业务或所有复杂交互，避免全局选择器影响其他主题 |
| 8bitcn/ui | S：按钮为 React，依赖 shadcn / radix-ui，像素装饰由额外节点组成；MIT；push 2026-11-05 | Vue 项目不直接导入。只选取有价值的形态策略；跨框架迁移成本中高 |
| Pixelact UI | S：React forwardRef、shadcn Button、主题 CSS 与样式变体；MIT；push 2026-07-29 | 形态参考后实现 Vue 版本；不能因为风格合适就引入 React 运行时 |
| Pixel-UI | P/S：Vue3 + TS；README 明确要求 CSS.paintWorklet；按钮读取 disabled/loading；树中未发现 LICENSE；push 2025-10-27 | 暂不采用。兼容降级和许可问题须先解决；其“100% 测试覆盖”只是项目宣称，本轮未验证 |
| Pixelium Design | S/T：Vue Button 实现、disabled/loading 绑定；代码 MIT；含字体和不同许可图标；push 2026-11-30 | 新发现的 Vue 原生候选，正式阶段优先做 Button/Dialog 最小实跑；仍不注册正式资产 |
| shadcn-vue | P/S：源码分发模式；DialogContent 使用 Reka DialogPortal / Overlay / Content；MIT；push 2026-11-28 | 复杂交互底座候选。需评估 Tailwind 默认样式与 CSS Tokens 的适配成本，仅拷贝必要组件 |
| Reka UI | P/S/T：Vue 无样式原语、包元数据、对应组件树；MIT；push 2026-12-02 | Dialog / Select / Tabs 按需封装候选；组件宣称可访问不等于当前组合已通过键盘与读屏验证 |

最近 push 仅表明仓库活动，不证明稳定发布、修复速度或兼容性。所有七个第三方项目的本轮运行状态均为“未运行”。仓库 API 的 license 是线索，最终以实际 license 文件及依赖附带条款为依据。

## 视觉分析与候选方案

已观察 Ninja 图像：村庄采用俯视视角与统一描边；角色、资源、技能图标具有不同信息密度；GUI 把选择、禁用及进度放在独立面板。可借鉴的是分层、比例和状态差异，不能把预览图当原生精灵文件。

本轮六个原创番茄钟小样使用相同业务内容。A 田园强调景物陪伴；B 轻像素强调工具可读性；C RPG 强调任务/成长语义；D 掌机收窄到四级绿；E 街机使用高对比与关卡氛围；F 赛博以夜色和少量霓虹建立氛围。它们是待用户判断的现代风格解释，不是历史硬件规格复原。

初步建议：先比较 A 与 B，允许“田园美术 + 简洁布局”。这基于工具使用场景的 AI 推断，尚无用户审美确认；完整细节、优势及限制见 apps/gallery/candidates.json。

## 反面设计样例（AI 提出的检查项）

尚未将任何作者作品评价为反例。当前反例是待检查的设计模式：长段中文全部像素字体；把霓虹铺满正文；混用 16px/32px 素材且非整数缩放；为了奖励遮挡开始按钮；多个库各自携带冲突全局样式；把仅商用授权误解为允许素材再分发。

数据可视化仍缺已观察的成熟像素图表参考。V1 后续应先保证坐标、数值和状态的可读性，再验证像素装饰，不预先定义装饰性图表组件。
