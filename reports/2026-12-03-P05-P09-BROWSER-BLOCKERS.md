# P05 / P09 · 浏览器验收推进与阻塞

当前结论：**部分验证完成，后续受到环境能力和权限阻塞；两个阶段均未因本轮而整体通过。**

## 实际推进

此前只观测到弹窗首尾切换时 activeElement 为 BODY，无法区分背景控件获焦还是整个网页失焦。本轮将观察器放入应用的本地诊断副本，由页面自己记录真实的 document.hasFocus、window blur/focus 和媒体查询，再从浏览器读取可见日志。生产组件和两个业务 HTML 均未修改。

已实际使用前台内置浏览器运行 task-focus.html：

| 场景 | 实际观测 | 结论 |
| --- | --- | --- |
| 任务标题按 Tab | 转至课程，documentFocused=true、insideModal=true | 普通内部导航有效 |
| 末尾“添加任务”按 Tab | window-blur；BODY；documentFocused=false；modal=true | 焦点离开了网页文档；没有证据显示背景业务控件获焦 |
| 点击关闭 | 弹窗关闭，返回“新建学习任务”，documentFocused=true | 该路径焦点恢复有效 |
| 当前动效条件 | reducedMotion=false；按钮 transitionDuration=0.1s；motion Token=.1s | 仅验证普通动效条件，不算减少动效验收 |

没有证据确认焦点究竟去了宿主的哪个控件，所以不直接断言“进入地址栏”。连续原生 Tab 曾在失焦后持续报告 BODY；改为定位到已知元素再分别测试内部 Tab 与末尾 Tab，得到了上表的可区分结果。没有将不稳定轨迹记为完整循环通过。

## 明确阻塞

1. 尝试观察宿主应用焦点时，电脑控制工具拒绝访问宿主应用，理由为工具的安全限制；未换标识或用其他技术绕过。
2. 尝试打开独立 Safari 验收时，工具返回 Computer Use permissions are not granted。第二浏览器没有成功被控制，也未声称其通过兼容性验证。
3. 当前浏览器实际公布的能力只有 visibility 和 viewport，没有媒体模拟接口。当前系统实际 reducedMotion=false，不能伪造媒体条件已启用。没有擅改用户系统偏好，也没有把改写 CSS 当作真实媒体触发。

当前证据不足以证明组件存在焦点漏洞，暂不加入未经验证的自定义焦点陷阱。

## 可复现产物

- scripts/create-browser-probes.mjs：生成三个本地诊断副本，记录焦点及动效条件。已经实际运行，检查未修改生产 HTML 的 SHA-256。
- reports/browser-verification/observations.json：从本轮实际工具结果整理的观测摘要，不冒称浏览器自动导出的完整原始 trace。
- 生产版本继续为 candidate.5；通用组件与业务功能未改，本轮不重复运行业务套件。上轮 82 项运行测试仍是最近完整结果。

从项目根目录运行：

```sh
node scripts/create-browser-probes.mjs
python3 -m http.server 4193 --bind 127.0.0.1 --directory .local/browser-qa
```

诊断页路径为 task-focus.html、pom-focus.html、workbench-focus.html。端口必须实际启动成功后才访问；本轮服务已停止，没有交付仍在运行的 localhost 链接。

## 解除阻塞与阶段状态

- P05 / P09：需要可控制的第二浏览器，以及支持媒体模拟的测试环境，或由用户在系统开启减少动效后再测试。授予电脑操作权限可以解除第二浏览器操作阻塞，但不能承诺解除宿主应用的独立安全限制。
- 当前无需用户再次选择视觉风格。需要的是测试环境/权限，不是审美验收。
- 解除后继续验证原生焦点边界、背景交互、真实减少动效及第二浏览器，再决定阶段是否通过。P08 的个人安装与 P10 日期候选仍沿用各自原记录，未因本轮升级或默认进入下一阶段。
