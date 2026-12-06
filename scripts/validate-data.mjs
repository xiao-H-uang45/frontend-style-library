import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { assessTransition } from './asset-lifecycle.mjs'
const json = p => JSON.parse(readFileSync(p, 'utf8'))
const refs = json('references/pixel-art/index.json')
const candidates = json('apps/gallery/candidates.json')
const registry = json('registry.json')
const ids = new Set()
for (const ref of refs) {
  for (const key of ['id','name','url','author','style','type','features','borrow','license','evidence']) assert.ok(ref[key], `${ref.id}: missing ${key}`)
  assert.ok(!ids.has(ref.id), `Duplicate id ${ref.id}`); ids.add(ref.id)
  assert.ok(/^https:\/\//.test(ref.url))
  assert.ok(['source','public','blocked'].includes(ref.evidence))
  if (ref.localPath) {
    assert.ok(existsSync(ref.localPath), `Missing ${ref.localPath}`)
    assert.equal(createHash('sha256').update(readFileSync(ref.localPath)).digest('hex'), ref.sha256)
  }
  assert.equal(ref.productionAllowed, false, 'Research previews must not auto-register as production assets')
}
for (const c of candidates) { assert.equal(c.palette.length, 5); for (const id of c.refs) assert.ok(ids.has(id), `Unknown reference ${id}`) }
assert.equal(candidates.length, 6)
const profile=json('reports/preference-profile.json')
assert.equal(registry.styles[0].directionConfirmed, true)
assert.equal(profile.directionConfirmed, true)
assert.equal(profile.confirmationEvidence.quote, '按这版继续')
const release = json('reports/v1-style-release-assessment.json')
for (const style of registry.styles) {
  assert.equal(style.productionReady, style.status === 'Stable')
  if (style.status !== 'Stable') continue
  const record = release.assets.find(asset => asset.id === style.id && asset.releaseVersion === style.version)
  assert.ok(record, `Missing release record for ${style.id} ${style.version}`)
  assert.ok(existsSync(record.evidence.releaseAcceptance.reference))
  const assessment = assessTransition({ ...record, version: style.version, status: 'Verified' }, 'Stable')
  assert.ok(assessment.allowed, assessment.problems.join(', '))
}
const index=json('styles/pixel-art/component-index.json')
let stableComponents = 0
for (const component of index.components) {
  assert.ok(existsSync(component.path))
  assert.ok(component.version)
  if (component.status === 'Stable') {
    const assessment = json(component.evidence.assessment)
    const lifecycle = json(component.evidence.lifecycle)
    const digest = createHash('sha256').update(readFileSync(component.path)).digest('hex')
    assert.equal(component.browserVerified, true)
    assert.equal(assessment.allowed, true)
    assert.equal(assessment.asset, component.id)
    assert.equal(assessment.to, 'Stable')
    assert.equal(lifecycle.status, 'Stable')
    assert.equal(lifecycle.release.version, component.version)
    assert.equal(lifecycle.release.path, component.path)
    assert.equal(lifecycle.release.sha256, digest)
    assert.equal(component.sha256, digest)
    stableComponents++
  } else {
    assert.equal(component.browserVerified, false)
    assert.notEqual(component.status, 'Verified')
  }
}
assert.deepEqual(registry.styles[0].components,index.components.map(({id,path,version,status}) => ({id,path,version,status})))
const assets=json('styles/pixel-art/assets-manifest.json')
for(const asset of assets.assets){
  assert.ok(existsSync(asset.path)); assert.ok(asset.license)
  assert.equal(createHash('sha256').update(readFileSync(asset.path)).digest('hex'),asset.sha256)
  for(const license of asset.licenses) assert.ok(existsSync(license))
  assert.equal(asset.browserVerified,false)
}
assert.equal(registry.styles[0].assets.length,assets.assets.length)
const html = readFileSync('pixel-style-board.html', 'utf8')
assert.ok(!/<script[^>]+src=/.test(html), 'Standalone export has external scripts')
assert.ok(!/<link[^>]+rel="stylesheet"/.test(html), 'Standalone export has external CSS')
assert.ok(!/url\(\/fonts\//.test(html), 'Standalone export has unembedded fonts')
assert.ok(html.includes('data:font/woff2;base64,'))
assert.ok(html.includes('THIRD PARTY NOTICES'))
const workbench=readFileSync('component-workbench.html','utf8')
assert.ok(workbench.includes('<meta name="style-factory-view" content="components">'))
assert.ok(!/<script[^>]+src=/.test(workbench))
console.log(JSON.stringify({result:'passed',references:refs.length,sourceImages:refs.filter(x=>x.imageStatus==='downloaded').length,candidates:candidates.length,implementedComponents:index.components.length,stableComponents,directionConfirmed:true,browserQA:'pending'},null,2))
