import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

export function inspectStyle(rootPath,styleId,{requireStable=false}={}) {
  const root=realpathSync(resolve(rootPath))
  const local=path=>{
    if(typeof path !== 'string' || isAbsolute(path)) throw new Error('Expected a library-relative path')
    const absolute=realpathSync(resolve(root,path)),rel=relative(root,absolute)
    if(rel === '..' || rel.startsWith('../') || isAbsolute(rel)) throw new Error('Asset escapes the library root')
    return absolute
  }
  const json=path=>JSON.parse(readFileSync(local(path),'utf8'))
  const registry=json('registry.json'),style=registry.styles?.find(x=>x.id === styleId)
  if(!style) throw new Error(`Unknown style: ${styleId}`)
  if(requireStable && (style.status !== 'Stable' || !style.productionReady)) throw new Error('Style is not Stable and production-ready')
  if(style.status === 'Deprecated') throw new Error('Style is deprecated; select an active version')
  const indexPath=`${style.path}/component-index.json`,index=json(indexPath),tokens=json(style.tokens)
  if(index.version !== style.version || tokens.version !== style.version) throw new Error('Style, component index and token versions disagree')
  const components=index.components.map(component=>{
    const declared=style.components.find(x=>x.id === component.id)
    if (!declared || declared.version !== component.version || declared.path !== component.path || declared.status !== component.status) {
      throw new Error(`Component index disagrees: ${component.id}`)
    }
    const absolutePath = local(component.path)
    const sha256 = createHash('sha256').update(readFileSync(absolutePath)).digest('hex')
    if ((component.status === 'Stable' || component.sha256 !== undefined) && component.sha256 !== sha256) {
      throw new Error(`Component hash mismatch: ${component.id}`)
    }
    return { ...component, absolutePath, sha256 }
  })
  const manifest=json(`${style.path}/assets-manifest.json`)
  for(const asset of manifest.assets) {
    const hash=createHash('sha256').update(readFileSync(local(asset.path))).digest('hex')
    if(hash !== asset.sha256) throw new Error(`Asset hash mismatch: ${asset.id}`)
    if(!asset.license) throw new Error(`Asset license missing: ${asset.id}`)
    for(const license of asset.licenses || []) local(license)
  }
  return {schemaVersion:1,root,style:{id:style.id,version:style.version,status:style.status,productionReady:style.productionReady,validation:style.validation,acceptance:style.humanPomodoroAcceptance || style.humanVisualAcceptance},design:local(style.design),usage:local(`${style.path}/USAGE.md`),tokens:local(style.tokens),componentIndex:local(indexPath),entry:local(`${style.path}/index.ts`),css:['tokens.css','components.css','fonts.css'].map(p=>local(`${style.path}/${p}`)),components,assets:manifest.assets,scope:'read-only index, path, hash and version validation; not browser or suitability verification'}
}
if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const [root,id,...flags]=process.argv.slice(2)
    if(!root || !id || flags.some(x=>x !== '--require-stable')) throw new Error('Usage: node inspect-style.mjs <library-root> <style-id> [--require-stable]')
    console.log(JSON.stringify(inspectStyle(root,id,{requireStable:flags.includes('--require-stable')}),null,2))
  } catch(error) { console.error(error.message);process.exitCode=1 }
}
