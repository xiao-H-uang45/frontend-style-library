# Soft Aura V2 使用说明（Draft 实验对照）

> 注意：`soft-aura` 当前生命周期为 **`Draft`**（`directionConfirmed: false`、`productionReady: false`），仅用于多流派架构对照与检阅台验证；正式业务接入须先完成人工视觉方向确认并按治理流程推进状态。

## 主题挂载方式

在业务局部容器挂载作用域类名与主题属性（零 `:root` 污染）：

```html
<div class="sf-theme sf-theme-soft-aura" data-sf-theme="soft-aura">
  <!-- 可选珊瑚橙强调：data-sf-accent="coral" -->
</div>
```
