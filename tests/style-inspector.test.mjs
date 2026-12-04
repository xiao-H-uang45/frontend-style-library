import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { inspectStyle } from '../skills/style-consumer/scripts/inspect-style.mjs'
const fixture=()=>{
  const root=mkdtempSync(join(tmpdir(),'style-contract-'))
  const save=(path,value)=>writeFileSync(join(root,path),typeof value === 'string' ? value : JSON.stringify(value))
  mkdirSync(join(root,'styles/demo'),{recursive:true})
  const component={id:'SfButton',path:'styles/demo/button.vue',version:'1.0.0',status:'Implemented'}
  save('registry.json',{styles:[{id:'demo',path:'styles/demo',version:'1.0.0',status:'Candidate',productionReady:false,tokens:'styles/demo/tokens.json',design:'styles/demo/DESIGN.md',components:[component]}]})
  save('styles/demo/component-index.json',{version:'1.0.0',components:[component]})
  save('styles/demo/tokens.json',{version:'1.0.0'})
  for(const path of ['button.vue','index.ts','tokens.css','components.css','fonts.css','DESIGN.md','USAGE.md','font.woff2','OFL.txt'])save(`styles/demo/${path}`,'fixture')
  const hash=createHash('sha256').update('fixture').digest('hex')
  save('styles/demo/assets-manifest.json',{assets:[{id:'font',path:'styles/demo/font.woff2',sha256:hash,license:'OFL-1.1',licenses:['styles/demo/OFL.txt']}]})
  return {root,save,dispose:()=>rmSync(root,{recursive:true,force:true})}
}
test('inspector resolves the real library read-only and returns exact component versions/hashes',()=>{
  const before=readFileSync('registry.json')
  const result=inspectStyle('.','pixel-art')
  assert.equal(result.components.length,10);assert.equal(result.style.version,'0.1.0-candidate.7')
  const dateInput = result.components.find(component => component.id === 'SfDateInput')
  assert.equal(dateInput.status, 'Stable')
  assert.equal(dateInput.version, '0.1.0')
  assert.equal(result.style.acceptance.quote,'验收通过')
  for(const component of result.components)assert.match(component.sha256,/^[a-f0-9]{64}$/)
  assert.deepEqual(readFileSync('registry.json'),before)
})
test('an approved candidate is not silently treated as a stable release',()=>{
  assert.throws(()=>inspectStyle('.','pixel-art',{requireStable:true}),/not Stable/)
})
test('unknown style is rejected without selecting a different style',()=>assert.throws(()=>inspectStyle('.','nonexistent'),/Unknown style/))
test('mismatched package/token version fails consumption',()=>{
  const f=fixture();try{f.save('styles/demo/tokens.json',{version:'2.0.0'});assert.throws(()=>inspectStyle(f.root,'demo'),/versions disagree/)}finally{f.dispose()}
})
test('mismatched component registry fails consumption',()=>{
  const f=fixture();try{f.save('styles/demo/component-index.json',{version:'1.0.0',components:[{id:'SfButton',path:'styles/demo/button.vue',version:'2.0.0'}]});assert.throws(()=>inspectStyle(f.root,'demo'),/Component index disagrees/)}finally{f.dispose()}
})
test('tampered material bytes fail the authorization provenance hash check',()=>{
  const f=fixture();try{f.save('styles/demo/font.woff2','different');assert.throws(()=>inspectStyle(f.root,'demo'),/hash mismatch/)}finally{f.dispose()}
})
test('missing material license evidence fails instead of silently assuming permission',()=>{
  const f=fixture();try{f.save('styles/demo/assets-manifest.json',{assets:[{id:'font',path:'styles/demo/font.woff2',sha256:createHash('sha256').update('fixture').digest('hex')}]});assert.throws(()=>inspectStyle(f.root,'demo'),/license missing/)}finally{f.dispose()}
})
test('a relative asset path cannot escape the supplied library through a symlink',()=>{
  const f=fixture(),outside=mkdtempSync(join(tmpdir(),'outside-style-'))
  try{writeFileSync(join(outside,'secret.vue'),'private');rmSync(join(f.root,'styles/demo/button.vue'));symlinkSync(join(outside,'secret.vue'),join(f.root,'styles/demo/button.vue'));assert.throws(()=>inspectStyle(f.root,'demo'),/escapes/)}finally{f.dispose();rmSync(outside,{recursive:true,force:true})}
})
