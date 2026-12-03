import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import postcss from 'postcss'
const data=JSON.parse(readFileSync('styles/pixel-art/tokens.json','utf8'))
const known=new Set([...Object.keys(data.tokens),...Object.values(data.businessThemes).flatMap(Object.keys)].map(k=>'--sf-'+k))
const cssPath='styles/pixel-art/components.css'
const tree=postcss.parse(readFileSync(cssPath,'utf8'))
const target=/^(color|background(-color)?|font(-family|-size|-weight)?|line-height|padding(-.+)?|margin(-.+)?|gap|row-gap|column-gap|border(-.+)?|box-shadow|text-shadow|outline(-.+)?|transition(-.+)?|opacity|clip-path|filter)$/
const exemptKeywords=new Set(['0','none','auto','inherit','transparent','currentColor'])
const declarations=[]; const exemptions=[]; const problems=[]
tree.walkDecls(decl=>{
  for(const name of decl.value.matchAll(/var\((--sf-[a-z0-9-]+)/g)) if(!known.has(name[1])) problems.push(`${decl.source.start.line}: unknown ${name[1]}`)
  if(!target.test(decl.prop)) return
  const entry={line:decl.source.start.line,property:decl.prop,value:decl.value}
  if(exemptKeywords.has(decl.value) || /^0 (auto|0)$/.test(decl.value)) { exemptions.push({...entry,reason:'structural zero, native inheritance or transparent paint'}); return }
  declarations.push({...entry,tokenized:decl.value.includes('var(--sf-')})
  if(/#[a-f0-9]{3,8}\b|\b\d+(\.\d+)?(px|rem|ms)\b/i.test(decl.value)) problems.push(`${entry.line}: literal design value ${decl.value}`)
})
for(const [name,token] of Object.entries(data.tokens)) for(const value of token.value.matchAll(/var\((--sf-[a-z0-9-]+)/g)) assert.ok(known.has(value[1]),`${name} references unknown token`)
const linear=v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4
const luminance=color=>{const values=color.slice(1).match(/../g).map(x=>linear(parseInt(x,16)/255));return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722}
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
const color=name=>data.tokens[name].value
const contrasts=[
 ['body/background',color('color-text'),color('color-background')],
 ['body/surface',color('color-text'),color('color-surface')],
 ['muted/surface',color('color-muted'),color('color-surface')],
 ['action/meadow',color('color-on-accent'),color('color-accent')],
 ['action/tomato',color('color-on-accent'),data.businessThemes.tomato['color-accent'].value],
 ['error/surface',color('color-error'),color('color-surface')],
 ['timer/surface',color('color-timer'),color('color-surface')],
 ['progress/track',color('color-progress'),color('color-progress-track'),3]
].map(([pair,foreground,background,threshold=4.5])=>({pair,foreground,background,ratio:Number(ratio(foreground,background).toFixed(2)),threshold}))
const tokenized=declarations.filter(x=>x.tokenized).length
const report={date:'2026-12-03',scope:cssPath,method:'CSS declaration audit; excludes original gallery/prototype CSS and native browser internals',eligibleDeclarations:declarations.length,tokenizedDeclarations:tokenized,coverage:declarations.length?tokenized/declarations.length:0,exemptions,contrasts,problems,notVerified:['rendering','hover/pressed appearance','font loading','responsive layout','browser dialog behavior','cross-project >=95% target']}
writeFileSync('reports/token-audit.json',JSON.stringify(report,null,2)+'\n')
assert.equal(problems.length,0,problems.join('\n'))
assert.equal(tokenized,declarations.length,'All eligible pilot CSS declarations must use tokens')
assert.ok(contrasts.every(x=>x.ratio>=x.threshold),'Contrast pair below internal text threshold; see token-audit.json')
console.log(JSON.stringify({tokenCoverage:report.coverage,eligibleDeclarations:report.eligibleDeclarations,contrastPairs:contrasts.length,scope:cssPath,browserVerified:false},null,2))
