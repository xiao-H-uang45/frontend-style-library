import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assessTransition } from '../scripts/asset-lifecycle.mjs'
const passed=keys=>Object.fromEntries(keys.map(key=>[key,{status:'passed',reference:`evidence/${key}.json`}]))
test('business idea can enter Candidate with origin, reuse rationale and duplicate audit',()=>{
  const asset={id:'EmptyState',version:'0.1.0-candidate.1',status:'Draft',evidence:passed(['origin','reuseRationale','duplicateAudit'])}
  const before=structuredClone(asset);assert.equal(assessTransition(asset,'Candidate').allowed,true);assert.deepEqual(asset,before)
})
test('status cannot jump straight from Candidate to Stable',()=>{
  const result=assessTransition({id:'x',version:'1',status:'Candidate'},'Stable')
  assert.equal(result.allowed,false);assert.ok(result.problems.includes('transition is not allowed'))
})
test('DOM tests alone cannot promote an asset to Verified',()=>{
  const result=assessTransition({id:'x',version:'1',status:'Implemented',evidence:passed(['interactionTests','tokenAudit'])},'Verified')
  assert.equal(result.allowed,false);assert.ok(result.problems.includes('missing passed evidence: humanAcceptance'))
})
test('pending and missing-reference evidence are not counted as passed',()=>{
  const asset={id:'x',version:'1',status:'Draft',evidence:{origin:{status:'passed'},reuseRationale:{status:'pending',reference:'source'},duplicateAudit:{status:'passed',reference:'audit'}}}
  assert.equal(assessTransition(asset,'Candidate').problems.length,2)
})
test('blocking issues prevent Verified and Stable even if evidence fields are supplied',()=>{
  const asset={id:'x',version:'1',status:'Implemented',evidence:passed(['interactionTests','tokenAudit','visualAudit','humanAcceptance']),openIssues:[{blocking:true,reason:'keyboard regression'}]}
  assert.equal(assessTransition(asset,'Verified').allowed,false)
})
test('deprecation requires a reason and replacement or migration evidence',()=>{
  assert.equal(assessTransition({id:'x',version:'1',status:'Stable'},'Deprecated').allowed,false)
  const asset={id:'x',version:'1',status:'Stable',evidence:passed(['deprecationReason','replacementOrMigration'])}
  assert.equal(assessTransition(asset,'Deprecated').allowed,true);asset.status='Deprecated';assert.equal(assessTransition(asset,'Stable').allowed,false)
})
