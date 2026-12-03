import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { auditLockfile } from '../scripts/audit-lockfile.mjs'
const read = name => JSON.parse(readFileSync(name, 'utf8'))

test('the actual project lockfile has portable paths and pinned registry packages', () => {
  assert.equal(auditLockfile(read('package.json'), read('package-lock.json')).result, 'passed')
})
test('a prefix-generated external package path is rejected before installation', () => {
  const lock = read('package-lock.json')
  const [path] = Object.keys(lock.packages).filter(Boolean)
  lock.packages[`../../private/tmp/style-factory-clean/node_modules/copied-package`] = lock.packages[path]
  assert.throws(() => auditLockfile(read('package.json'), lock), /Nonportable lockfile package path/)
})
test('a local dependency link and mismatched root pins are rejected', () => {
  const manifest = read('package.json'), lock = read('package-lock.json')
  lock.packages['node_modules/vue'].link = true
  assert.throws(() => auditLockfile(manifest, lock), /Linked dependency/)
  manifest.dependencies.vue = '0.0.0'
  assert.throws(() => auditLockfile(manifest, lock), /dependencies mismatch/)
})
