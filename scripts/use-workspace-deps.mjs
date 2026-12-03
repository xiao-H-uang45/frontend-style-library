import { existsSync, readFileSync, symlinkSync, lstatSync, readlinkSync, unlinkSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
const cacheRoots = [resolve('../meldwork-trial/Meldwork-main/frontend/node_modules'), resolve('../lancer/node_modules')]
const expected = JSON.parse(readFileSync('package.json'))
const selected = Object.entries({...expected.dependencies, ...expected.devDependencies}).map(([name, version]) => {
  const found = cacheRoots.map(root => resolve(root, name)).find(path => existsSync(resolve(path, 'package.json')) && JSON.parse(readFileSync(resolve(path, 'package.json'))).version === version)
  if (!found) throw Error(`Missing compatible cached dependency: ${name}@${version}`)
  return [name, found]
})
if (existsSync('node_modules')) {
  if (!lstatSync('node_modules').isSymbolicLink()) { console.log('Existing dependency directory left unchanged.'); process.exit(0) }
  if (!cacheRoots.includes(resolve(readlinkSync('node_modules')))) throw Error('Unknown dependency link; left unchanged')
  unlinkSync('node_modules')
}
mkdirSync('node_modules/.bin', { recursive: true })
for (const [name, source] of selected) {
  const target = resolve('node_modules', name)
  mkdirSync(dirname(target), { recursive: true })
  symlinkSync(source, target, 'dir')
  const pkg = JSON.parse(readFileSync(resolve(source, 'package.json')))
  const bins = typeof pkg.bin === 'string' ? {[name.split('/').at(-1)]: pkg.bin} : pkg.bin || {}
  for (const [command, entry] of Object.entries(bins)) {
    const bin = resolve('node_modules/.bin', command)
    if (!existsSync(bin)) symlinkSync(resolve(source, entry), bin)
  }
}
console.log(`Linked ${selected.length} version-checked dependencies without modifying source workspaces. No downloads or lockfile generated.`)
