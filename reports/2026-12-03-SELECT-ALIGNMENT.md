# 下拉箭头偏移修正

日期：2026-12-03。用户明确要求“修正问题”。风格包升级到 0.1.0-candidate.4；Input / Select 的共享字段布局版本为 candidate.4，API、Tokens 数值、按钮破口及配色不变。

## 复现与根因

在真实浏览器打开学习任务编辑框。桌面同排日期字段的帮助文字使字段行增高；Grid 默认拉伸字段，并将多余高度分配给优先级字段内部的 auto 轨道。箭头相对 .sf-select-wrap 以 50% 居中，而原生 select 保持内容高度，中心因此错位。select 原先为 inline-block，还存在行内基线留白。

修前实测：select 高 47.1953px，wrapper 高 74.9922px，箭头中心相对 select 向下偏 13.8945px。证据在 select-alignment/before.json 与 before-desktop.jpg；此前源码推断已由本次真实布局测量确认。

## 修正

共享组件样式 .sf-field 增加 align-content:start，阻止内部行轨道被空余高度拉伸；.sf-select 增加 display:block，移除行内基线间隙。箭头继续以真实控件同高的 wrapper 定位，无逐页面像素补偿。

规范源及学习任务页消费副本同步升级。受控升级前的 provided-assets、consumption-plan、consumption-report 和独立审计保留 initial 快照，原始独立实验目录未改；style-upgrade.json 记录八个变动文件的修前/修后哈希。不要将当前受控升级后的资产与“首次独立实验无改动”混为同一时点。

## 实际验证

使用 tests/select-alignment.browser.mjs 的真实 DOM 几何断言：箭头中心偏差 ≤0.5px，wrapper 与 select 高差 ≤0.5px。不能在 jsdom 用零矩形冒充通过。

| 场景 | 修后箭头中心偏差 | wrapper 与 select 高差 |
| --- | --- | --- |
| 桌面正常编辑 | -0.0039px | 0px |
| 桌面日期错误及必填错误出现 | -0.0039px | 0px |
| 390×844 移动错误状态 | -0.0039px | 0px |
| 课程 / 状态 / 到期三个筛选框 | 各 -0.0039px | 各 0px |

六个布局场景通过；测量记录在 select-alignment/measurements.json。保存修前、修后桌面与移动错误状态截图。开发服务缓存曾继续返回旧 CSS，回归断言正确失败；没有将失败当通过。重新构建后通过实际 HTTP 生产页面验证，确认浏览器加载新样式。

现有 60 项库/番茄/资产治理测试和 18 项学习任务测试共 78 项通过。学习任务、番茄、Gallery 和独立库均已重新构建；Tokens / 素材与独立库隔离检查通过。构建日志位于 select-alignment-*.txt。

## 交付与边界

task-manager.html、pomodoro.html、component-workbench.html、pixel-style-board.html、tomato-meadow-preview.html 已重新导出。学习任务没有新增业务逻辑或预置数据；异常存档保护保持原行为。

本次只证明该布局问题在所列场景修正。最终业务页人工验收、减少动效触发、跨浏览器/完整键盘循环与完整类型检查仍按原记录保留，不因修复此问题而自动晋升 Stable。


## 后续人工验收

2026-12-03，修正版交付后用户明确回复“验收通过”。修正后的学习任务页及下拉箭头定位已获人工验收。上文待确认描述保留为交付时状态；减少动效触发、完整键盘/跨浏览器、类型检查和安装限制不会因此自动通过。
