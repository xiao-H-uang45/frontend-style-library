import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as components from '../dist-library/meadow.js'
const bundle=readFileSync('dist-library/meadow.js','utf8')
const componentIndex=JSON.parse(readFileSync('styles/pixel-art/component-index.json','utf8'))
assert.deepEqual(Object.keys(components).sort(),componentIndex.components.map(component=>component.id).sort())
const outputPath=process.argv[2] ?? 'reports/library-build.json'
assert.ok(!bundle.includes('references/pixel-art'))
assert.ok(!bundle.includes('examples/pomodoro'))
assert.ok(!bundle.includes('setInterval'))
const html=await renderToString(createSSRApp({render:()=>h('main',{class:'sf-theme-meadow'},[h(components.SfPanel,{title:'独立构建检查'},{default:()=>[h(components.SfButton,null,()=> '独立按钮'),h(components.SfTimerDisplay,{remainingSeconds:61}),h(components.SfDateInput,{label:'验收日期',modelValue:'2026-12-03'})]})])}))
assert.ok(html.includes('独立按钮'))
assert.ok(html.includes('01:01'))
assert.match(html, /type="date"[^>]+value="2026-12-03"/)
const css=readFileSync('dist-library/meadow.css','utf8')
assert.ok(css.includes('--sf-color-accent'))
const report={date:'2026-12-04',result:'passed',exportedComponents:Object.keys(components),runtimeExternals:['vue'],checks:['independent ESM library build','no gallery/reference/business timer dependency','SSR import and composition'],browserRenderingVerified:false,crossProjectReuseVerified:false}
writeFileSync(outputPath,JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report,null,2))
