import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs'
import { resolve, relative, join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import postcss from 'postcss'
const [inputRoot,outputFile]=process.argv.slice(2)
assert.ok(inputRoot && outputFile,'Usage: node audit-consumption.mjs <consumer-root> <report.json>')
const root=resolve(inputRoot),read=path=>readFileSync(join(root,path),'utf8'),json=path=>JSON.parse(read(path))
const provided=json('provided-assets.json'),plan=json('consumption-plan.json')
const unchanged=provided.files.map(item=>({path:item.path,expected:item.sha256,actual:createHash('sha256').update(readFileSync(join(root,item.path))).digest('hex')}))
assert.ok(unchanged.every(x=>x.expected === x.actual),'Provided style assets were modified')
const library=json('style-library/registry.json').styles.find(x=>x.id === plan.style.id)
const tokens=json(`style-library/${library.path}/tokens.json`)
assert.equal(tokens.version,plan.style.version)
const known=new Set([...Object.keys(tokens.tokens),...Object.values(tokens.businessThemes || {}).flatMap(Object.keys)].map(x=>'--sf-'+x))
const files=[]
function walk(directory){for(const name of readdirSync(join(root,directory))){const path=join(directory,name);if(statSync(join(root,path)).isDirectory())walk(path);else if(/\.(vue|css)$/.test(path))files.push(path)}}
walk('src');files.push(`style-library/${library.path}/components.css`)
const source=files.filter(x=>x.endsWith('.vue')).map(read).join('\n')
const reused=plan.applicableExistingKinds.filter(id=>new RegExp(`<${id}(?:\\s|[/>])`).test(source))
const eligible=/^(color|background(-color)?|font(-family|-size|-weight)?|line-height|padding(-.+)?|margin(-.+)?|gap|row-gap|column-gap|border(-.+)?|box-shadow|text-shadow|outline(-.+)?|transition(-.+)?|animation-duration|opacity|clip-path|filter)$/
const exempt=/^(0|none|auto|inherit|transparent|currentColor|0 auto)$/
const declarations=[],exemptions=[],unknown=[],literals=[],svg=[]
for(const path of files) {
  const text=read(path),styles=path.endsWith('.vue')?[...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(x=>x[1]):[text]
  for(const style of styles)postcss.parse(style).walkDecls(d=>{
    for(const ref of d.value.matchAll(/var\((--sf-[a-z0-9-]+)/g))if(!known.has(ref[1]))unknown.push({path,value:ref[1]})
    if(!eligible.test(d.prop))return
    const item={path,line:d.source.start.line,property:d.prop,value:d.value}
    if(exempt.test(d.value)){exemptions.push({...item,reason:'structural zero, inherited/native or transparent paint'});return}
    if(d.prop==='clip-path' && d.value==='inset(50%)' && d.parent.selector?.includes('sf-progress__heading')){exemptions.push({...item,reason:'visually hidden accessible label geometry'});return}
    const literal=/#[a-f0-9]{3,8}\b|\b\d+(\.\d+)?(px|rem|ms)\b/i.test(d.value)
    if(literal)literals.push(item)
    declarations.push({...item,tokenized:d.value.includes('var(--sf-') && !literal})
  })
  if(path.endsWith('.vue'))for(const match of text.matchAll(/\b(?:fill|stroke)="([^"]+)"/g)){
    const value=match[1];if(['none','currentColor','transparent'].includes(value))continue
    const ref=value.match(/^var\((--sf-[a-z0-9-]+)\)$/)
    svg.push({path,value,tokenized:Boolean(ref && known.has(ref[1]))})
  }
}
const denominator=declarations.length+svg.length,numerator=declarations.filter(x=>x.tokenized).length+svg.filter(x=>x.tokenized).length
const report={schemaVersion:1,result:'passed',date:'2026-12-03',styleVersion:tokens.version,providedStyleFiles:unchanged,allProvidedStyleFilesUnchanged:true,plan,componentsReused:reused,reuse:{applicable:plan.applicableExistingKinds.length,reused:reused.length,ratio:plan.applicableExistingKinds.length ? reused.length/plan.applicableExistingKinds.length : null,scope:'component kinds from frozen consumption plan, not all available components'},tokenAudit:{files,eligible:denominator,tokenized:numerator,coverage:denominator ? numerator/denominator : null,exemptions,structuralExemptions:['CSS layout dimensions, intrinsic ratios, data-driven geometry and media queries; 48rem shared compact breakpoint and 64rem business reflow breakpoint','authorized font-face resource declaration; no extra production image files'],unknown,literals},limits:['automated source/hash audit is not a visual acceptance','duplicate semantic implementations require manual review','critical interactions require their actual test/browser evidence','new business human acceptance pending']}
assert.equal(unknown.length,0,'Unknown design token');assert.ok(report.reuse.ratio>=0.8,'Applicable component reuse below initial target');assert.ok(report.tokenAudit.coverage>=0.95,'Token coverage below initial target')
writeFileSync(resolve(outputFile),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({result:report.result,styleFilesUnchanged:unchanged.length,reuse:report.reuse,tokenCoverage:report.tokenAudit.coverage,eligible:denominator},null,2))
