# Soft Aura · 现代柔光（实验对照皮肤）

- **状态**：`Draft`（`directionConfirmed: false`、`productionReady: false`）
- **定位**：Frontend Style Factory V2 的第 3 套跨流派压测对照皮肤，用于证明同一套 `core/components/`（`SfButton` / `SfPanel` / `SfDialog`）零条件分支源码不仅能支撑复古像素与实体掌机，也能无缝呈现现代柔光与磨砂玻璃拟态。

## 与两套复古风格的五大反差维度

1. **色彩与材质**：清透冷灰白画布（`#f3f6fc`）、纯白浮层卡片（`#ffffff`）、雾蓝次级面（`#eef2fb`）、深石板墨字（`#182038`）、蔚蓝靛紫主色（`#3b4ef0`）与 `1px` 半透明细边（`rgba(24, 32, 56, 0.12)`），全部色对满足 WCAG AA（≥ 4.5:1 / 进度 ≥ 3.0:1）。
2. **几何轮廓**：全胶囊按钮（`radius-pill: 999px`）、大圆角柔和卡片（`radius-panel: 20px`）与大圆角浮层弹窗（`comp-dialog-radius: 24px`），零锯齿、零硬投影。
3. **按钮材质与微交互**：Primary 采用高光线性渐变 + 蔚蓝弥散柔光投影，hover 丝滑上浮 `-1px`，active 微缩放 `scale(0.98)`；Secondary 为纯白浮起柔和胶囊；Quiet 为极简通透胶囊。
4. **毛玻璃与层级通透感**：`SfDialog` 遮罩启用 `backdrop-filter: blur(10px)`，弹层表面采用半透明白蓝渐变 + `blur(16px)` + 顶部玻璃高光边。
5. **弹性动效与减弱动效门禁**：采用 `cubic-bezier(0.22, 1, 0.36, 1)`、`160ms / 240ms` 丝滑曲线，并由 `factory/build-tokens.mjs` 自动注入 `@media (prefers-reduced-motion: reduce)` 归零保护。
6. **可选业务强调**：提供 `coral`（珊瑚橙 `#cc3f2c`）可选强调，严守 `businessThemeForbiddenKeys`，绝不覆盖焦点环、计时色、进度色与错误色。
