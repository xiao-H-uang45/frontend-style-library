# 候选组件使用说明

当前风格包为 0.1.0-candidate.7；Dialog 为 candidate.6，Button 为 candidate.5，四个其他基础组件为 candidate.2，Input/Select 为 candidate.4，TimerDisplay 为 candidate.3，以 component-index.json 为准。用户已验收视觉基线及完整番茄业务页面；风格包状态为 Candidate，SfDateInput 组件单独为 Stable。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SfPanel, SfInput, SfButton } from './styles/pixel-art'
import './styles/pixel-art/tokens.css'
import './styles/pixel-art/components.css'
const task = ref('')
</script>
<template>
  <main class="sf-theme-meadow" data-sf-accent="tomato">
    <SfPanel title="当前目标">
      <SfInput v-model="task" label="目标名称"/>
      <SfButton @click="console.log(task)">开始专注</SfButton>
    </SfPanel>
  </main>
</template>
```

不指定 data-sf-accent 时使用绿色田园强调。引用路径以新项目的实际目录调整。可把整个 styles/pixel-art 目录拷入 Vue 3 项目，保持 fonts.css 和 assets/fonts 的相对位置；字体使用需同时保留目录里的所有 OFL 上游许可。

| 组件 | 输入及默认 | 输出 / 插槽 | 状态与职责 |
| --- | --- | --- | --- |
| SfButton | variant=primary（secondary/quiet/danger）；size=medium；type=button；disabled/loading=false | click(MouseEvent)；默认文本插槽 | loading 同时禁用；不执行业务或生成奖励 |
| SfPanel | title 可选；as=section（article/div） | 默认、actions、footer 插槽 | 只负责结构与容器样式，标题与区块关联 |
| SfInput | v-model string，label 必填；help/error；disabled/required；type=text（email/password/search） | update:modelValue(string) | 中文输入由 Vue 原生 v-model 处理；错误与帮助关联到控件 |
| SfDateInput | v-model string（YYYY-MM-DD 或空字符串）；label 必填；id/name、min/max、help/error、disabled/required 可选 | update:modelValue(string) | 原生日期选择。浏览器决定日期显示和弹窗；应用负责日期范围、存档及业务校验。 |
| SfCheckbox | v-model boolean，label 必填；disabled；v-model:indeterminate boolean | update:modelValue(boolean)、update:indeterminate(false) | 用户改变选项时清除 mixed 并通知父组件；外部也可控制 |
| SfSelect | v-model string，label、options[{value,label,disabled?}]；placeholder/error/disabled | update:modelValue(string) | 原生 select，未实现可搜索组合框 |
| SfProgress | label 必填；value 可不传；max=100；showValue=true | 无事件 | value 不传为不确定进度；有限值裁剪到 0..max |
| SfTabs | v-model string；label；items[{value,label,disabled?}] | update:modelValue；每个 value 对应具名 panel 插槽 | value 唯一；自动激活；空值/无效值显示首个可用项，全部禁用时无选中项 |
| SfDialog | v-model:open boolean；title；description；closeLabel=关闭；closeOnBackdrop=true | update:open、close、unsupported；默认/footer 插槽 | 原生模态；不支持 showModal 时报告 unsupported，不伪装通过 |
| SfTimerDisplay | remainingSeconds number；running/disabled=false；label=专注时间；startLabel=开始专注（可选） | start、pause、reset；caption 插槽 | 仅格式化与请求动作，不启动计时、累计时长、发奖励或写数据 |

## 预览与证据

component-workbench.html 是无需服务器的单文件工作台；可切换田园/番茄强调、按钮大小、正常/禁用/加载/错误状态，操作表单、Tabs、Dialog 和独立计时样例，并查看调用片段及 Token。

实际 DOM 契约测试见 tests/components.spec.ts；计时逻辑见 tests/timer.test.mjs；颜色与覆盖检查见 reports/token-audit.json。工作台不是 Storybook，尚无 Storybook 插件、跨浏览器视觉回归或完整模板类型检查能力。

工作台目前验证了构建与 DOM 状态接口；悬停/按下外观、字体、触屏与响应式仍需真实浏览器。不要仅凭控件能挂载就确认可访问性。

## 独立构建

`npm run build:library` 从 styles/pixel-art/entry.ts 构建 dist-library/meadow.js 和 meadow.css，运行时外部依赖只有 Vue。`npm run check:library` 检查导出、业务隔离和 SSR 组合；这不是第二个业务项目的复用实验，也不是浏览器截图验证。

数字字体为可选独立资源，library entry 不自动带字体。需要像素数字时额外引用 fonts.css，并保留 assets/fonts 内的原始字体和许可。
