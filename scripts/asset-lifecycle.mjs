import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const next={Draft:['Candidate','Deprecated'],Candidate:['Implemented','Deprecated'],Implemented:['Verified','Deprecated'],Verified:['Stable','Deprecated'],Stable:['Deprecated'],Deprecated:[]}
export function assessTransition(asset,target) {
  const problems=[]
  if(!asset?.id || !asset.version || !next[asset.status]) problems.push('asset identity, version or current status missing')
  if(!next[asset?.status]?.includes(target)) problems.push('transition is not allowed')
  const evidence=asset?.evidence || {}
  const required=target==='Candidate' ? ['origin','reuseRationale','duplicateAudit'] : target==='Implemented' ? ['source','api','independentPreview','licenseAudit'] : target==='Verified' ? ['interactionTests','tokenAudit','visualAudit','humanAcceptance'] : target==='Stable' ? ['crossProjectReuse','compatibility','releaseAcceptance'] : target==='Deprecated' ? ['deprecationReason','replacementOrMigration'] : []
  for(const key of required) {
    const entry=evidence[key]
    if(!entry || entry.status !== 'passed' || typeof entry.reference !== 'string' || !entry.reference.trim()) problems.push(`missing passed evidence: ${key}`)
  }
  if(['Verified','Stable'].includes(target) && (asset.openIssues || []).some(issue=>issue.blocking)) problems.push('blocking issues remain')
  return {asset:asset?.id,version:asset?.version,from:asset?.status,to:target,allowed:problems.length===0,problems,scope:'policy assessment only; callers must inspect actual evidence files before changing a production index'}
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [file,target]=process.argv.slice(2)
    if(!file || !target) throw new Error('Usage: node asset-lifecycle.mjs <candidate.json> <target-state> (read-only assessment)')
    const result=assessTransition(JSON.parse(readFileSync(file,'utf8')),target)
    console.log(JSON.stringify(result,null,2)); if(!result.allowed) process.exitCode=1
  } catch(error){console.error(error.message);process.exitCode=1}
}
