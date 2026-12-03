import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export function auditLockfile(manifest, lock) {
  assert.equal(lock.lockfileVersion, 3, 'Expected npm lockfile v3')
  assert.equal(lock.name, manifest.name, 'Lockfile project name mismatch')
  assert.equal(lock.version, manifest.version, 'Lockfile project version mismatch')
  const root = lock.packages?.['']
  assert.ok(root, 'Missing lockfile root package')
  assert.equal(root.version, manifest.version)
  for (const field of ['dependencies', 'devDependencies']) {
    assert.deepEqual(root[field] || {}, manifest[field] || {}, `Lockfile ${field} mismatch`)
    for (const [name, version] of Object.entries(manifest[field] || {})) {
      assert.equal(lock.packages[`node_modules/${name}`]?.version, version, `Missing pinned dependency ${name}`)
    }
  }
  let packages = 0
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (!path) continue
    assert.match(path, /^(?:node_modules\/(?:@[^/]+\/)?[^/.][^/]*)(?:\/node_modules\/(?:@[^/]+\/)?[^/.][^/]*)*$/, `Nonportable lockfile package path: ${path}`)
    assert.ok(!entry.link, `Linked dependency: ${path}`)
    assert.ok(entry.resolved?.startsWith('https://registry.npmjs.org/'), `Non-registry dependency: ${path}`)
    assert.match(entry.integrity || '', /^sha512-/, `Missing package integrity: ${path}`)
    packages++
  }
  return { result: 'passed', packages, scope: 'pinned root dependencies, portable package paths, official registry URLs and integrity; not runtime compatibility' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(process.argv[2] || '.')
  const read = name => JSON.parse(readFileSync(resolve(root, name), 'utf8'))
  console.log(JSON.stringify(auditLockfile(read('package.json'), read('package-lock.json')), null, 2))
}
