import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import postcss from 'postcss'
const read = path=>readFileSync(path,'utf8')
const tokens = JSON.parse(read('styles/pixel-art/tokens.json'))
const known = new Set([...Object.keys(tokens.tokens),...Object.values(tokens.businessThemes).flatMap(Object.keys)].map(x=>'--sf-'+x))
const eligible = /^(color|background(-color)?|font(-family|-size|-weight)?|line-height|padding(-.+)?|margin(-.+)?|gap|row-gap|column-gap|border(-.+)?|box-shadow|text-shadow|outline(-.+)?|transition(-.+)?|opacity|clip-path|filter)$/
const exempt = /^(0|none|auto|inherit|transparent|currentColor|0 auto)$/
const declarations=[], exemptions=[]
for(const path of ['styles/pixel-art/components.css','examples/pomodoro/pomodoro.css']) {
  const tree=postcss.parse(read(path))
  tree.walkDecls(d=>{
    for(const ref of d.value.matchAll(/var\((--sf-[a-z0-9-]+)/g)) assert.ok(known.has(ref[1]),`${path}: unknown ${ref[1]}`)
    if(!eligible.test(d.prop)) return
    const entry={path,line:d.source.start.line,property:d.prop,value:d.value}
    if(exempt.test(d.value)) {exemptions.push({...entry,reason:'structural zero, inheritance or transparent paint'});return}
    if(d.prop === 'clip-path' && ['.pom-tomato-icon::before','.pom-tomato-icon::after'].includes(d.parent.selector)) {
      exemptions.push({...entry,reason:'pixel tomato drawing geometry; color uses declared art tokens'})
      return
    }
    declarations.push({...entry,tokenized:d.value.includes('var(--sf-')})
    assert.ok(d.value.includes('var(--sf-'),`${path}:${entry.line}: design declaration needs token: ${d.value}`)
    assert.ok(!/#[a-f0-9]{3,8}\b|\b\d+(\.\d+)?(px|rem|ms)\b/i.test(d.value),`${path}:${entry.line}: literal design value`)
  })
}
const scene=read('examples/pomodoro/TomatoGarden.vue')
const fills=[...scene.matchAll(/fill="([^"]+)"/g)]
assert.equal(fills.length,16)
for(const [,value] of fills) {const match=value.match(/^var\((--sf-[a-z0-9-]+)\)$/);assert.ok(match && known.has(match[1]),`SVG fill needs registered token: ${value}`)}
const source=read('examples/pomodoro/App.vue')
const index=JSON.parse(read('styles/pixel-art/component-index.json'))
const components=index.components.filter(c=>source.includes(`<${c.id} `)).map(c=>({id:c.id,version:c.version,sha256:createHash('sha256').update(read(c.path)).digest('hex')}))
assert.equal(components.length,9,'All nine applicable component kinds must be reused')
assert.ok(!source.includes('apps/gallery') && !scene.includes('apps/gallery/'),'Business app must not import the research gallery')
const report={date:'2026-12-03',result:'passed',styleVersion:tokens.version,scope:['styles/pixel-art/components.css','examples/pomodoro/pomodoro.css','examples/pomodoro/TomatoGarden.vue'],method:'eligible CSS design declarations plus SVG fill attributes; not a claim about all repository CSS',eligibleDeclarations:declarations.length+fills.length,tokenizedDeclarations:declarations.filter(x=>x.tokenized).length+fills.length,coverage:1,components,reuse:{denominator:'nine existing generic component kinds applicable to this Pomodoro requirement set',applicable:9,reused:9,ratio:1,newGenericComponents:0,businessOnly:['TomatoGarden','App','usePomodoro','core/model.mjs'],secondProjectReuseVerified:false},exemptions,structuralExemptions:['CSS widths, min-height, grid tracks, aspect ratio and responsive breakpoint (48rem from DESIGN.md)','SVG viewBox and path geometry retained from approved original artwork','seven-day bar width encodes measured focus seconds, not a design constant','font-face resource declaration is an authorized font asset, not application styling'],limitations:['no global cross-project Token coverage claim','no full TypeScript check','human final business-page acceptance pending']}
writeFileSync('reports/pomodoro-audit.json',JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({result:report.result,eligibleDeclarations:report.eligibleDeclarations,coverage:report.coverage,reusedKinds:components.length,newGenericComponents:0},null,2))
