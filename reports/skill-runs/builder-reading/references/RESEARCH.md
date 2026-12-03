# 阅读记录 × Game Boy：研究账本

研究日期：2026-12-03。研究范围为低成本方向探索。通过网页工具检索公开来源，并读取可达的作者页、官方文档与 GitHub 文件；没有启动浏览器、下载素材包、登录产品或运行第三方组件。结构化原链接、作者、分类、许可边界、访问结果及检索证据编号见 [research.json](research.json)。证据编号仅作为检索日志索引；可长期追溯的入口为各原链接，网页内容可能改变。

## 来源与适用边界

| ID | 作者 / 来源 | 实际取得 | 未取得 | 本轮用途 |
| --- | --- | --- | --- | --- |
| R01 | Yana Myakinnik / [Behance 阅读应用](https://www.behance.net/gallery/232990879/Reading-App-UIUX-Design) | 搜索摘要 | 页面正文、作品图 | 极简阅读业务的反例基线；不推断其布局 |
| R02 | Waseem Height / [Dribbble 掌机交互](https://dribbble.com/shots/24581118-Nintendo-Gameboy-Emulator-UI-UX) | 作者正文 | 真正作品图、Figma 原型运行 | 可见反馈、机身隐喻；多步开机不适合快捷阅读记录，是本轮反例 |
| R03 | [Game UI Database](https://www.gameuidatabase.com/) | 检索与打开失败记录 | 任何可用站内样本 | 无视觉结论；R05 仅作游戏框体的局部替代 |
| R04 | [Figma Community 检索](https://www.figma.com/community/search?query=gameboy) | 检索与打开失败记录 | 原始社区文件、许可、组件 | 不采用第三方搬运站的许可说法 |
| R05 | ash / [itch.io Gameboy UI asset pack](https://aerialdash.itch.io/gameboy-ui-asset-pack) | 作者正文；预览媒体 URL 可达 | 素材包、本地截图、视觉精读 | 框体分类；发现许可冲突，禁止打包导入 |
| R06 | skeddles / [Lospec GB](https://lospec.com/palette-list/lospec-gb) | 作者正文、色阶说明；示例媒体 URL 可达 | 本地示例图、视觉精读 | 四阶与灰紫变体的方法参考，候选自主配色 |
| R07 | Kenney / [Pixel UI Pack](https://kenney.nl/assets/pixel-ui-pack) | 作者产品页、CC0 声明、发布线索 | 下载包与包内许可、运行 | 可复用素材的备选，本次零导入 |
| R08 | Abbie / [The StoryGraph 官方帮助](https://thestorygraph.freshdesk.com/support/solutions/articles/79000142013-getting-started-with-storygraph) | 官方业务流程正文 | 主站界面、真实产品运行、统计图像 | 阅读分类、当前页码和更新入口的业务语义 |
| R09 | nostalgic-css / [NES.css](https://github.com/nostalgic-css/NES.css) | README、LICENSE、package.json 文件文本 | 安装、实际渲染、兼容性运行 | 现有组件取舍；不引入 NES 框架 |

## 已取得与未取得的证据

- **公开资料**：R02、R05、R06、R07、R08 的正文成功读取；R01 仅有搜索摘要。
- **文档 / 源码文件确认**：R09 README 指明仅 CSS、无 JS、需自行布局；LICENSE 文件确认 MIT。package.json 可读，包含较旧开发链依赖；这不是当前维护活跃度或安全性的结论。
- **图像**：R05、R06 的原图链接工具报告可达，但本轮没有本地保存或完成视觉精读。R02 的 Image 链接误指广告，已排除，不能算设计图。没有本地研究图像、桌面截图或移动截图。
- **实际运行**：未安装、运行任何外部组件或产品。候选自己的检查见阶段报告。
- **AI 推断**：三候选的布局、配色、密度取舍，以及阅读记录不应经过开机流程，均为本轮设计判断，等待用户反馈。

## 许可冲突：为什么不用现成像素素材

R05 搜索快照仍把该包描述为免费且 CC-BY-SA 4.0；本次读取作者页正文则显示付费、允许商用与修改、禁止再分发或转售。两者冲突未解决，原始包内许可未取得。不将搜索摘要当作授权，不下载、不采购、不复制、不进入素材清单。可在主视觉明确后向作者或包内条款核实具体使用范围。

R07 作者页明确 CC0，但本次没有实际需要，不为研究而引入 750 个文件。候选书封、机身和夜景全部由本项目 CSS 与普通字符构成，没有 Nintendo 标志、游戏角色或商业书封。

## 现有组件评估

| 检查维度 | NES.css 的证据和边界 | 本轮决策 |
| --- | --- | --- |
| 技术栈 / 覆盖 | README：CSS-only，提供组件、布局自行定义；未逐项运行覆盖 | buildless 可兼容，但无需引入 |
| 安装 | README：npm / Yarn / CSS 链接；本次未执行 | 无安装、无 CDN |
| 许可与再分发 | LICENSE 原文：MIT，保留版权与许可 | 确认许可类型；本次无源码复制 |
| 维护线索 | package.json 含旧开发依赖；未查最新 release / 提交，活跃度待核实 | 不用 Star 数作验证 |
| 兼容性 | README 宣称近期 Chrome/Firefox/Safari；未经本次运行 | 不作为已通过证据 |
| 中文与风格 | 文档提示默认英文字体范围；NES 不等于 Game Boy | 使用清晰系统中文字体，自主配色与框体 |
| 改造成本 | AI 估计：仍需布局、中文策略和三方向大幅定制 | 自主实现少量语义 HTML/CSS，停在候选 |

Kenney、itch.io 资产是图像素材而非原生 Web 组件，不具备输入校验、焦点管理、响应式布局或阅读业务状态。即使授权清楚，也不能直接替代组件工程。

## 分类覆盖与缺口

页面 / 布局：R01、R02（视觉细节未核对）；组件 / 游戏 UI：R05、R07、R09；导航与进度：R08；素材 / 配色：R05、R06、R07；反馈 / 反例：R02；图表：R08 只确认统计入口，未观察真实统计图。因此本轮只展示页数与天数，不仿造所谓已验证图表风格。

下一阶段应先获得用户明确的视觉选择，再补所选方向的可用视觉参考、中文长文本、空态、错误态、真实桌面/移动渲染。当前来源广度足够支持探索，证据深度不足以晋升 Verified。
