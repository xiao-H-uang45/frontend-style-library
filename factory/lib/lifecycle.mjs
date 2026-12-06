import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

export const LIFECYCLE_STATES = [
  'Draft',
  'Candidate',
  'Implemented',
  'Verified',
  'Stable',
  'Deprecated'
]

export const ALLOWED_TRANSITIONS = {
  Draft: ['Candidate', 'Deprecated'],
  Candidate: ['Implemented', 'Deprecated'],
  Implemented: ['Verified', 'Deprecated'],
  Verified: ['Stable', 'Deprecated'],
  Stable: ['Deprecated'],
  Deprecated: []
}

export const REQUIRED_EVIDENCE = {
  Candidate: ['origin', 'reuseRationale', 'duplicateAudit'],
  Implemented: ['source', 'api', 'independentPreview', 'licenseAudit'],
  Verified: ['interactionTests', 'tokenAudit', 'visualAudit', 'humanAcceptance'],
  Stable: ['crossProjectReuse', 'compatibility', 'releaseAcceptance'],
  Deprecated: ['deprecationReason', 'replacementOrMigration']
}

export function assessTransition(asset, target) {
  const problems = []
  if (!asset?.id || !asset.version || !ALLOWED_TRANSITIONS[asset.status]) {
    problems.push('asset identity, version or current status missing')
  }
  if (!ALLOWED_TRANSITIONS[asset?.status]?.includes(target)) {
    problems.push(`transition ${asset?.status} -> ${target} is not allowed`)
  }
  const evidence = asset?.evidence || {}
  const required = REQUIRED_EVIDENCE[target] || []
  for (const key of required) {
    const entry = evidence[key]
    if (!entry || entry.status !== 'passed' || typeof entry.reference !== 'string' || !entry.reference.trim()) {
      problems.push(`missing passed evidence: ${key}`)
    }
  }
  if (['Verified', 'Stable'].includes(target) && (asset.openIssues || []).some(issue => issue.blocking)) {
    problems.push('blocking issues remain')
  }
  return {
    asset: asset?.id,
    version: asset?.version,
    from: asset?.status,
    to: target,
    allowed: problems.length === 0,
    problems,
    scope: 'policy assessment only; automated checks never auto-promote assets to Verified or Stable'
  }
}

export function auditAssetLifecycle(asset, rootDir = '.') {
  const problems = []
  if (!LIFECYCLE_STATES.includes(asset?.status)) {
    problems.push(`${asset?.id || 'unknown'}: invalid lifecycle status "${asset?.status}"`)
    return { ok: false, problems }
  }
  if (asset.productionReady && asset.status !== 'Stable') {
    problems.push(`${asset.id}: productionReady=true is only allowed for Stable assets (current: ${asset.status})`)
  }
  if (asset.status === 'Verified' || asset.status === 'Stable') {
    const requiredKeys = asset.status === 'Verified'
      ? REQUIRED_EVIDENCE.Verified
      : [...REQUIRED_EVIDENCE.Verified, ...REQUIRED_EVIDENCE.Stable]
    const evidence = asset.evidence || {}
    for (const key of requiredKeys) {
      const entry = evidence[key]
      if (!entry || entry.status !== 'passed' || typeof entry.reference !== 'string' || !entry.reference.trim()) {
        problems.push(`${asset.id} (${asset.status}): missing passed evidence "${key}"`)
        continue
      }
      const refPath = entry.reference.split('#')[0]
      if (!existsSync(resolve(rootDir, refPath))) {
        problems.push(`${asset.id} (${asset.status}): evidence reference does not exist: ${refPath}`)
      }
    }
    if ((asset.openIssues || []).some(issue => issue.blocking)) {
      problems.push(`${asset.id} (${asset.status}): blocking openIssues remain`)
    }
  }
  return { ok: problems.length === 0, problems }
}
