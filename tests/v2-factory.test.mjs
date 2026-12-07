import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'

import { buildTokens } from '../factory/build-tokens.mjs'
import { buildRegistry } from '../factory/build-registry.mjs'
import { auditFactory } from '../factory/audit-factory.mjs'
import { contrastRatio, parseColor } from '../factory/lib/contrast.mjs'
import { scaffoldComponent } from '../factory/scaffold-component.mjs'
import { addConsumer, diffConsumer, initConsumer, updateConsumer, verifyConsumer } from '../factory/sync-consumer.mjs'
import { inspectStyle } from '../skills/style-consumer/scripts/inspect-style.mjs'
import { verifyStandaloneHtml } from '../workbench/export-standalone.mjs'

const REPO_ROOT = resolve('.')

function createTempFactorySandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'sf-v2-factory-'))
  for (const rel of [
    'package.json',
    'THIRD_PARTY_NOTICES.md',
    'core/contracts',
    'core/styles',
    'styles/pixel-art/v2',
    'styles/pixel-art/DESIGN.md',
    'styles/pixel-art/USAGE.md',
    'styles/pixel-art/fonts.css',
    'styles/pixel-art/assets-manifest.json',
    'styles/pixel-art/assets',
    'styles/night-handheld/v2',
    'styles/night-handheld/DESIGN.md',
    'styles/night-handheld/USAGE.md',
    'styles/night-handheld/fonts.css',
    'styles/night-handheld/assets-manifest.json',
    'styles/soft-aura/v2',
    'reports/2026-12-07-V2-STAGE3-MIGRATION.md',
    'reports/2026-12-07-V2-RELEASE-REVIEW.md',
    'reports/v2-factory-audit.json',
    'examples-v2/pomodoro-v2/consumption-report.json',
    'examples-v2/reading-v2/consumption-report.json'
  ]) {
    cpSync(join(REPO_ROOT, rel), join(dir, rel), { recursive: true })
  }
  return dir
}

function runSyncCli(args) {
  try {
    const stdout = execFileSync(process.execPath, [join(REPO_ROOT, 'factory/sync-consumer.mjs'), ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })
    return { status: 0, stdout, stderr: '' }
  } catch (error) {
    return {
      status: error.status ?? 1,
      stdout: String(error.stdout || ''),
      stderr: String(error.stderr || '')
    }
  }
}

test('core token-schema contract defines exactly 75 required L1 tokens and hard guardrails', () => {
  const schema = JSON.parse(readFileSync(join(REPO_ROOT, 'core/contracts/token-schema.json'), 'utf8'))
  assert.equal(schema.schemaVersion, 2)
  assert.equal(Object.keys(schema.requiredL1).length, 75)
  assert.equal(schema.requiredL1['control-height-md'].minPx, 44)
  assert.equal(schema.requiredL1['motion-none'].exact, '0ms')
  for (const forbidden of ['color-timer', 'color-progress', 'color-progress-track', 'color-focus', 'color-error']) {
    assert.ok(schema.businessThemeForbiddenKeys.includes(forbidden), `Missing forbidden key: ${forbidden}`)
  }
})

test('build-tokens generates and verifies all three styles with Portal, accent, reduced-motion, and legacy aliases', () => {
  const res = buildTokens({ root: REPO_ROOT, check: true })
  assert.equal(res.ok, true)
  assert.equal(res.styles.length, 3)
  for (const s of res.styles) {
    assert.equal(s.l1Count, 75)
  }

  const pixelCss = readFileSync(join(REPO_ROOT, 'styles/pixel-art/v2/tokens.css'), 'utf8')
  assert.ok(!/:root\b/.test(pixelCss), 'Generated tokens.css must never pollute :root')
  assert.ok(pixelCss.includes(':where(.sf-theme.sf-theme-pixel-art)'))
  assert.ok(pixelCss.includes(':where(.sf-theme-meadow)'))
  assert.ok(pixelCss.includes(':where([data-sf-portal-theme="pixel-art"])'))
  assert.ok(pixelCss.includes('[data-sf-accent="tomato"]'))
  assert.ok(pixelCss.includes('@media (prefers-reduced-motion: reduce)'))

  const nightCss = readFileSync(join(REPO_ROOT, 'styles/night-handheld/v2/tokens.css'), 'utf8')
  assert.ok(!/:root\b/.test(nightCss))
  assert.ok(nightCss.includes(':where(.sf-theme.sf-theme-night-handheld)'))
  assert.ok(nightCss.includes(':where([data-sf-portal-theme="night-handheld"])'))
  assert.ok(nightCss.includes('--nh-paper: var(--sf-color-surface);'))
  assert.ok(nightCss.includes('@media (prefers-reduced-motion: reduce)'))

  const softCss = readFileSync(join(REPO_ROOT, 'styles/soft-aura/v2/tokens.css'), 'utf8')
  assert.ok(!/:root\b/.test(softCss))
  assert.ok(softCss.includes(':where(.sf-theme.sf-theme-soft-aura)'))
  assert.ok(softCss.includes(':where([data-sf-portal-theme="soft-aura"])'))
  assert.ok(softCss.includes('[data-sf-accent="coral"]'))
  assert.ok(softCss.includes('cubic-bezier(0.22, 1, 0.36, 1)'))
  assert.ok(softCss.includes('@media (prefers-reduced-motion: reduce)'))
})

test('build-tokens detects drift, missing L1 keys, <44px control height, forbidden business overrides, and unknown var()', () => {
  const sandbox = createTempFactorySandbox()
  try {
    buildTokens({ root: sandbox })
    assert.equal(buildTokens({ root: sandbox, check: true }).ok, true)

    // 1. Drift detection
    const cssPath = join(sandbox, 'styles/pixel-art/v2/tokens.css')
    writeFileSync(cssPath, readFileSync(cssPath, 'utf8') + '\n/* manual drift */\n')
    assert.throws(() => buildTokens({ root: sandbox, check: true }), /Drift detected/)
    buildTokens({ root: sandbox })

    // 2. Missing L1 key
    const pixelTokensPath = join(sandbox, 'styles/pixel-art/v2/tokens.json')
    const originalTokens = readFileSync(pixelTokensPath, 'utf8')
    const missingDoc = JSON.parse(originalTokens)
    delete missingDoc.tokens['z-modal']
    writeFileSync(pixelTokensPath, JSON.stringify(missingDoc, null, 2))
    assert.throws(() => buildTokens({ root: sandbox }), /Missing required L1 token: z-modal/)

    // 3. control-height-md < 44px
    const smallHeightDoc = JSON.parse(originalTokens)
    smallHeightDoc.tokens['control-height-md'].value = '40px'
    writeFileSync(pixelTokensPath, JSON.stringify(smallHeightDoc, null, 2))
    assert.throws(() => buildTokens({ root: sandbox }), /below required minimum 44px/)

    // 4. motion-none !== 0ms
    const badMotionDoc = JSON.parse(originalTokens)
    badMotionDoc.tokens['motion-none'].value = '10ms'
    writeFileSync(pixelTokensPath, JSON.stringify(badMotionDoc, null, 2))
    assert.throws(() => buildTokens({ root: sandbox }), /must equal "0ms"/)

    // 5. businessThemes forbidden override
    const forbiddenDoc = JSON.parse(originalTokens)
    forbiddenDoc.businessThemes.tomato['color-timer'] = { type: 'color', value: '#b64c39' }
    writeFileSync(pixelTokensPath, JSON.stringify(forbiddenDoc, null, 2))
    assert.throws(() => buildTokens({ root: sandbox }), /forbidden from overriding "color-timer"/)

    // 6. Unknown var() reference
    const unknownVarDoc = JSON.parse(originalTokens)
    unknownVarDoc.tokens['comp-button-bg'].value = 'var(--sf-does-not-exist)'
    writeFileSync(pixelTokensPath, JSON.stringify(unknownVarDoc, null, 2))
    assert.throws(() => buildTokens({ root: sandbox }), /references unknown variable --sf-does-not-exist/)
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})

test('build-registry verifies real V2.0.0 Stable registry, SHA-256 hashes, 3 styles, NightHandheldFrame extension, and catches circular deps', () => {
  const res = buildRegistry({ root: REPO_ROOT, check: true })
  assert.equal(res.ok, true)
  const reg = JSON.parse(readFileSync(join(REPO_ROOT, 'v2/registry.json'), 'utf8'))
  assert.equal(reg.schemaVersion, 2)
  assert.equal(reg.factoryVersion, '2.0.0')
  assert.equal(reg.styles.length, 3)

  const pixelArt = reg.styles.find(s => s.id === 'pixel-art')
  assert.ok(pixelArt)
  assert.equal(pixelArt.version, '2.0.0')
  assert.equal(pixelArt.status, 'Stable')
  assert.equal(pixelArt.directionConfirmed, true)
  assert.equal(pixelArt.productionReady, true)
  assert.ok(pixelArt.assets.some(a => a.id === 'fusion-pixel-12-zh-hans' && a.status === 'Stable'))

  const handheld = reg.styles.find(s => s.id === 'night-handheld')
  assert.ok(handheld)
  assert.equal(handheld.version, '2.0.0')
  assert.equal(handheld.status, 'Stable')
  assert.equal(handheld.directionConfirmed, true)
  assert.equal(handheld.productionReady, true)
  assert.ok(handheld.extensions.some(e => e.id === 'NightHandheldFrame' && e.version === '2.0.0' && e.status === 'Stable'))
  assert.ok(handheld.extensions.some(e => e.id === 'NightMilestone' && e.version === '2.0.0' && e.status === 'Stable'))

  assert.equal(reg.core.components.length, 9)
  assert.equal(reg.core.blocks.length, 1)
  assert.equal(reg.core.blocks[0].id, 'SfTimerDisplay')
  for (const item of [...reg.core.components, ...reg.core.blocks]) {
    assert.equal(item.version, '2.0.0', `${item.id} should be released as 2.0.0`)
    assert.equal(item.status, 'Stable', `${item.id} should be Stable after V2.0.0 release acceptance`)
  }

  const softAura = reg.styles.find(s => s.id === 'soft-aura')
  assert.ok(softAura)
  assert.equal(softAura.status, 'Draft')
  assert.equal(softAura.directionConfirmed, false)
  assert.equal(softAura.productionReady, false)

  const sandbox = createTempFactorySandbox()
  try {
    buildTokens({ root: sandbox })
    scaffoldComponent({ root: sandbox, name: 'SfAlpha', engine: 'native' })
    scaffoldComponent({ root: sandbox, name: 'SfBeta', engine: 'native' })
    const alphaMetaPath = join(sandbox, 'core/components/SfAlpha/meta.json')
    const betaMetaPath = join(sandbox, 'core/components/SfBeta/meta.json')
    const alphaMeta = JSON.parse(readFileSync(alphaMetaPath, 'utf8'))
    const betaMeta = JSON.parse(readFileSync(betaMetaPath, 'utf8'))
    alphaMeta.internalDeps = ['SfBeta']
    betaMeta.internalDeps = ['SfAlpha']
    writeFileSync(alphaMetaPath, JSON.stringify(alphaMeta, null, 2))
    writeFileSync(betaMetaPath, JSON.stringify(betaMeta, null, 2))
    assert.throws(() => buildRegistry({ root: sandbox }), /Circular internalDeps/)
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})

test('audit-factory passes on real repo and accurately blocks hardcoded CSS, unknown vars, low contrast, forbidden runtime APIs, and bogus Stable claims', () => {
  const report = auditFactory({ root: REPO_ROOT, writeReport: false })
  assert.equal(report.ok, true, report.problems.join('\n'))
  assert.equal(report.summary.requiredL1Tokens, 75)
  assert.equal(report.summary.stylesAudited, 3)
  assert.equal(report.summary.componentsAudited, 12)
  assert.equal(report.summary.cssTokenCoverage, 1)
  assert.equal(report.summary.isolationViolations, 0)
  assert.ok(report.notVerified.length >= 4)

  // Verify rgba() and 8-digit hex compositing in contrast parser
  assert.deepEqual(parseColor('rgba(24, 32, 56, 0.5)'), { r: 24, g: 32, b: 56, a: 0.5 })
  const rgbaRatio = contrastRatio('rgba(24, 32, 56, 0.9)', '#ffffff')
  assert.ok(rgbaRatio.raw > 10)

  const sandbox = createTempFactorySandbox()
  try {
    buildTokens({ root: sandbox })
    scaffoldComponent({ root: sandbox, name: 'SfDemo', engine: 'native' })
    buildRegistry({ root: sandbox })
    assert.equal(auditFactory({ root: sandbox, writeReport: false }).ok, true)

    // 1. Hardcoded color & unknown var & :root & L3 leak in core CSS
    const cssFile = join(sandbox, 'core/components/SfDemo/SfDemo.css')
    const origCss = readFileSync(cssFile, 'utf8')
    writeFileSync(cssFile, ':root { color: #ff0000; }\n:where(.sf-theme) [data-sf-component="demo"] { background: var(--sf-unknown-xyz); border-color: var(--sf-art-sky); }\n')
    buildRegistry({ root: sandbox })
    const cssFail = auditFactory({ root: sandbox, writeReport: false })
    assert.equal(cssFail.ok, false)
    assert.ok(cssFail.problems.some(p => p.includes('forbidden :root')))
    assert.ok(cssFail.problems.some(p => p.includes('literal design value')))
    assert.ok(cssFail.problems.some(p => p.includes('unknown token --sf-unknown-xyz')))
    assert.ok(cssFail.problems.some(p => p.includes('L3 style extension token --sf-art-sky is forbidden in core')))
    writeFileSync(cssFile, origCss)

    // 2. Forbidden business isolation runtime APIs (localStorage, setInterval, fetch)
    const vueFile = join(sandbox, 'core/components/SfDemo/SfDemo.vue')
    const origVue = readFileSync(vueFile, 'utf8')
    writeFileSync(vueFile, origVue.replace('const state =', 'localStorage.getItem("k"); setInterval(() => {}, 1000); fetch("/api");\nconst state ='))
    buildRegistry({ root: sandbox })
    const isoFail = auditFactory({ root: sandbox, writeReport: false })
    assert.equal(isoFail.ok, false)
    assert.ok(isoFail.businessIsolation.violations.some(v => v.rule === 'localStorage'))
    assert.ok(isoFail.businessIsolation.violations.some(v => v.rule === 'setInterval'))
    assert.ok(isoFail.businessIsolation.violations.some(v => v.rule === 'fetch'))
    writeFileSync(vueFile, origVue)

    // 3. Low WCAG contrast failure
    const nightTokensPath = join(sandbox, 'styles/night-handheld/v2/tokens.json')
    const origNightTokens = readFileSync(nightTokensPath, 'utf8')
    const badContrastDoc = JSON.parse(origNightTokens)
    badContrastDoc.tokens['color-text-muted'].value = '#eee6c8'
    writeFileSync(nightTokensPath, JSON.stringify(badContrastDoc, null, 2))
    buildTokens({ root: sandbox })
    buildRegistry({ root: sandbox })
    const contrastFail = auditFactory({ root: sandbox, writeReport: false })
    assert.equal(contrastFail.ok, false)
    assert.ok(contrastFail.problems.some(p => p.includes('[contrast:night-handheld:default] muted/surface')))
    writeFileSync(nightTokensPath, origNightTokens)
    buildTokens({ root: sandbox })

    // 4. Unverified Stable lifecycle claim blocked
    const metaPath = join(sandbox, 'core/components/SfDemo/meta.json')
    const origMeta = readFileSync(metaPath, 'utf8')
    const bogusStable = JSON.parse(origMeta)
    bogusStable.status = 'Stable'
    writeFileSync(metaPath, JSON.stringify(bogusStable, null, 2))
    assert.throws(() => buildRegistry({ root: sandbox }), /missing passed evidence/)
    const lifecycleFail = auditFactory({ root: sandbox, writeReport: false })
    assert.equal(lifecycleFail.ok, false)
    assert.ok(lifecycleFail.problems.some(p => p.includes('[lifecycle:SfDemo]')))
    writeFileSync(metaPath, origMeta)
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})

test('scaffold-component generates valid 4-file scaffolds and rejects duplicates or invalid names', () => {
  const sandbox = createTempFactorySandbox()
  try {
    buildTokens({ root: sandbox })
    const nativeRes = scaffoldComponent({ root: sandbox, name: 'SfBadge', engine: 'native', layer: 'components' })
    assert.equal(nativeRes.ok, true)
    assert.equal(nativeRes.files.length, 4)

    const rekaRes = scaffoldComponent({ root: sandbox, name: 'SfPopover', engine: 'reka-ui', layer: 'components' })
    assert.equal(rekaRes.ok, true)
    const rekaMeta = JSON.parse(readFileSync(join(sandbox, 'core/components/SfPopover/meta.json'), 'utf8'))
    assert.equal(rekaMeta.engine, 'reka-ui')
    assert.equal(rekaMeta.status, 'Draft')
    assert.ok(rekaMeta.npmDeps['reka-ui'])

    const extRes = scaffoldComponent({ root: sandbox, name: 'NightMeter', engine: 'native', layer: 'extensions', style: 'night-handheld' })
    assert.equal(extRes.ok, true)

    // Duplicate refused
    assert.throws(() => scaffoldComponent({ root: sandbox, name: 'SfBadge', engine: 'native' }), /Refusing to overwrite/)
    // Invalid core name refused
    assert.throws(() => scaffoldComponent({ root: sandbox, name: 'BadName', engine: 'native' }), /must start with "Sf"/)
    // Extension without --style refused
    assert.throws(() => scaffoldComponent({ root: sandbox, name: 'NightMeter2', engine: 'native', layer: 'extensions' }), /--style <id> is required/)

    // All scaffolded assets (+ existing NightHandheldFrame & NightMilestone extensions in sandbox) build into registry and pass audit cleanly
    buildRegistry({ root: sandbox })
    const audit = auditFactory({ root: sandbox, writeReport: false })
    assert.equal(audit.ok, true, audit.problems.join('\n'))
    assert.equal(audit.summary.componentsAudited, 5)
    assert.ok(audit.anatomyAudit.some(a => a.id === 'NightMeter'))
    assert.ok(audit.anatomyAudit.some(a => a.id === 'NightHandheldFrame'))
    assert.ok(audit.anatomyAudit.some(a => a.id === 'NightMilestone'))
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})

test('sync-consumer supports Monorepo subdirs, transitive deps, tamper detection, diff/add/update, --package-json, verify --json, and --require-stable', () => {
  const factorySandbox = createTempFactorySandbox()
  const consumerRoot = mkdtempSync(join(tmpdir(), 'sf-v2-monorepo-'))
  try {
    // Prepare factory sandbox with 3 components (SfDemoBtn, SfDemoModal -> depends on SfDemoBtn + reka-ui, SfDemoTag)
    buildTokens({ root: factorySandbox })
    scaffoldComponent({ root: factorySandbox, name: 'SfDemoBtn', engine: 'native' })
    scaffoldComponent({ root: factorySandbox, name: 'SfDemoModal', engine: 'reka-ui' })
    scaffoldComponent({ root: factorySandbox, name: 'SfDemoTag', engine: 'native' })

    const modalMetaPath = join(factorySandbox, 'core/components/SfDemoModal/meta.json')
    const modalMeta = JSON.parse(readFileSync(modalMetaPath, 'utf8'))
    modalMeta.internalDeps = ['SfDemoBtn']
    writeFileSync(modalMetaPath, JSON.stringify(modalMeta, null, 2))
    buildRegistry({ root: factorySandbox })

    // Monorepo app layout: <consumerRoot>/apps/web/
    const appDir = join(consumerRoot, 'apps/web')
    const targetDir = join(appDir, 'src/vendor/style-factory')
    const lockFile = join(appDir, 'style-lock.json')
    mkdirSync(appDir, { recursive: true })
    const appPkgPath = join(appDir, 'package.json')
    writeFileSync(appPkgPath, JSON.stringify({
      name: '@demo/web',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    // 1. --require-stable rejects Draft V2 assets
    assert.throws(
      () => initConsumer({
        source: factorySandbox,
        target: targetDir,
        lock: lockFile,
        style: 'pixel-art',
        components: ['SfDemoModal'],
        requireStable: true
      }),
      /--require-stable rejected non-Stable/
    )

    // 2. init via CLI in Monorepo subdir
    const initCli = runSyncCli([
      'init',
      '--source', factorySandbox,
      '--target', targetDir,
      '--lock', lockFile,
      '--style', 'pixel-art',
      '--accent', 'tomato',
      '--components', 'SfDemoModal',
      '--with-fonts'
    ])
    assert.equal(initCli.status, 0, initCli.stderr)

    const lockDoc = JSON.parse(readFileSync(lockFile, 'utf8'))
    assert.equal(lockDoc.schemaVersion, 2)
    assert.equal(lockDoc.targetDir, 'src/vendor/style-factory')
    assert.ok(/^[a-f0-9]{64}$/.test(lockDoc.source.registrySha256))
    assert.deepEqual(lockDoc.components.map(c => c.id), ['SfDemoBtn', 'SfDemoModal'])
    assert.ok(lockDoc.requiredNpmDeps.vue)
    assert.ok(lockDoc.requiredNpmDeps['reka-ui'])
    // Zero absolute paths in style-lock.json
    assert.ok(!isAbsolute(lockDoc.targetDir))
    assert.ok(!isAbsolute(lockDoc.noticesFile))
    assert.ok(!readFileSync(lockFile, 'utf8').includes(factorySandbox), 'Lockfile must never leak source absolute path')
    for (const f of [...lockDoc.files, ...lockDoc.generatedFiles]) {
      assert.ok(!isAbsolute(f.localPath), `Absolute localPath leaked: ${f.localPath}`)
    }
    const notices = readFileSync(join(appDir, lockDoc.noticesFile), 'utf8')
    assert.ok(notices.includes('Reka UI'))
    assert.ok(notices.includes('SIL OPEN FONT LICENSE'))

    // 3. verify --json passes
    const verifyOk = runSyncCli(['verify', '--lock', lockFile, '--json'])
    assert.equal(verifyOk.status, 0, verifyOk.stderr)
    const verifyOkJson = JSON.parse(verifyOk.stdout)
    assert.equal(verifyOkJson.ok, true)
    assert.ok(verifyOkJson.checkedFiles > 0)
    assert.deepEqual(verifyOkJson.tamperedFiles, [])
    assert.deepEqual(verifyOkJson.missingFiles, [])
    assert.deepEqual(verifyOkJson.missingLicenses, [])
    assert.deepEqual(verifyOkJson.missingDependencies, [])

    // 4. Simulate tampering a readonly file -> blocked by verify --json and update
    const btnLocalAbs = join(appDir, lockDoc.files.find(f => f.sourcePath.endsWith('SfDemoBtn.vue')).localPath)
    const originalBtnContent = readFileSync(btnLocalAbs, 'utf8')
    writeFileSync(btnLocalAbs, originalBtnContent + '\n<!-- local tamper -->\n')

    const verifyTampered = runSyncCli(['verify', '--lock', lockFile, '--json'])
    assert.notEqual(verifyTampered.status, 0)
    const tamperedJson = JSON.parse(verifyTampered.stdout)
    assert.equal(tamperedJson.ok, false)
    assert.equal(tamperedJson.tamperedFiles.length, 1)
    assert.ok(tamperedJson.tamperedFiles[0].endsWith('SfDemoBtn.vue'))

    assert.throws(
      () => updateConsumer({ lock: lockFile, source: factorySandbox }),
      /local tamper\/integrity errors/
    )

    // 5. Restore file -> verify passes again
    writeFileSync(btnLocalAbs, originalBtnContent)
    assert.equal(verifyConsumer({ lock: lockFile }).ok, true)

    // 6. Upstream change -> diff detects it -> update refreshes it
    const upstreamBtn = join(factorySandbox, 'core/components/SfDemoBtn/SfDemoBtn.vue')
    writeFileSync(upstreamBtn, readFileSync(upstreamBtn, 'utf8') + '\n<!-- upstream v2 patch -->\n')
    buildRegistry({ root: factorySandbox })

    const diffRes = diffConsumer({ lock: lockFile, source: factorySandbox })
    assert.equal(diffRes.hasChanges, true)
    assert.equal(diffRes.changedFiles.length, 1)
    assert.equal(diffRes.changedFiles[0].sourcePath, 'core/components/SfDemoBtn/SfDemoBtn.vue')

    const updateRes = updateConsumer({ lock: lockFile, source: factorySandbox })
    assert.equal(updateRes.ok, true)
    assert.equal(verifyConsumer({ lock: lockFile }).ok, true)
    assert.ok(readFileSync(btnLocalAbs, 'utf8').includes('upstream v2 patch'))

    // 7. add incrementally syncs SfDemoTag
    const addRes = addConsumer({ lock: lockFile, source: factorySandbox, components: ['SfDemoTag'] })
    assert.equal(addRes.ok, true)
    assert.deepEqual(addRes.components, ['SfDemoBtn', 'SfDemoModal', 'SfDemoTag'])
    assert.equal(verifyConsumer({ lock: lockFile }).ok, true)

    // 8. --package-json missing dependency detection
    const missingDepPkg = join(consumerRoot, 'missing-reka-package.json')
    writeFileSync(missingDepPkg, JSON.stringify({ name: '@demo/no-reka', dependencies: { vue: '3.5.33' } }))
    const verifyMissingDep = runSyncCli(['verify', '--lock', lockFile, '--package-json', missingDepPkg, '--json'])
    assert.notEqual(verifyMissingDep.status, 0)
    const missingDepJson = JSON.parse(verifyMissingDep.stdout)
    assert.equal(missingDepJson.ok, false)
    assert.deepEqual(missingDepJson.missingDependencies, ['reka-ui'])

    // 9. Monorepo upward package.json lookup when app-level package.json is absent
    rmSync(appPkgPath)
    writeFileSync(join(consumerRoot, 'package.json'), JSON.stringify({
      name: '@demo/monorepo-root',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }))
    const verifyUpward = runSyncCli(['verify', '--lock', lockFile, '--json'])
    assert.equal(verifyUpward.status, 0, verifyUpward.stderr)
    const upwardJson = JSON.parse(verifyUpward.stdout)
    assert.equal(upwardJson.ok, true)
    assert.ok(upwardJson.packageJson.endsWith('/package.json'))
  } finally {
    rmSync(factorySandbox, { recursive: true, force: true })
    rmSync(consumerRoot, { recursive: true, force: true })
  }
})

test('sync-consumer real Stage 2 molds (SfButton/SfPanel/SfDialog) full Monorepo lifecycle across pixel-art and night-handheld', () => {
  const consumerRoot = mkdtempSync(join(tmpdir(), 'sf-v2-stage2-real-'))
  try {
    // Prepare Monorepo layout: <consumerRoot>/apps/web/
    const webAppDir = join(consumerRoot, 'apps/web')
    const webTarget = join(webAppDir, 'src/vendor/style-factory')
    const webLock = join(webAppDir, 'style-lock.json')
    mkdirSync(webAppDir, { recursive: true })
    writeFileSync(join(webAppDir, 'package.json'), JSON.stringify({
      name: '@stage2/web',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    // 1. init pixel-art with SfDialog under --require-stable succeeds for V2.0.0 Stable,
    //    auto-expands internalDeps ["SfButton"], declares reka-ui, and records registrySha256
    const initCli = runSyncCli([
      'init',
      '--source', REPO_ROOT,
      '--target', webTarget,
      '--lock', webLock,
      '--style', 'pixel-art',
      '--components', 'SfDialog',
      '--accent', 'tomato',
      '--with-fonts',
      '--require-stable'
    ])
    assert.equal(initCli.status, 0, initCli.stderr)

    const lockDoc = JSON.parse(readFileSync(webLock, 'utf8'))
    assert.equal(lockDoc.schemaVersion, 2)
    assert.equal(lockDoc.source.factoryVersion, '2.0.0')
    assert.equal(lockDoc.source.requireStable, true)
    assert.equal(lockDoc.style.id, 'pixel-art')
    assert.equal(lockDoc.style.version, '2.0.0')
    assert.equal(lockDoc.style.status, 'Stable')
    assert.equal(lockDoc.style.businessTheme, 'tomato')
    assert.ok(/^[a-f0-9]{64}$/.test(lockDoc.source.registrySha256))
    assert.deepEqual(lockDoc.components.map(c => c.id), ['SfButton', 'SfDialog'])
    assert.ok(lockDoc.requiredNpmDeps.vue)
    assert.ok(lockDoc.requiredNpmDeps['reka-ui'])
    assert.ok(lockDoc.files.some(f => f.sourcePath === 'styles/pixel-art/v2/skin.css'))
    assert.ok(lockDoc.files.some(f => f.sourcePath === 'core/components/SfButton/SfButton.vue'))
    assert.ok(lockDoc.files.some(f => f.sourcePath === 'core/components/SfDialog/SfDialog.vue'))
    assert.ok(!readFileSync(webLock, 'utf8').includes(REPO_ROOT), 'Lockfile must not leak source absolute path')

    const verify1 = runSyncCli(['verify', '--lock', webLock, '--json'])
    assert.equal(verify1.status, 0, verify1.stderr)
    assert.equal(JSON.parse(verify1.stdout).ok, true)

    // 3. Simulate tampering synced SfButton.vue -> blocked by verify --json and update
    const syncedBtnEntry = lockDoc.files.find(f => f.sourcePath === 'core/components/SfButton/SfButton.vue')
    assert.ok(syncedBtnEntry)
    const syncedBtnAbs = join(webAppDir, syncedBtnEntry.localPath)
    const originalBtn = readFileSync(syncedBtnAbs, 'utf8')
    writeFileSync(syncedBtnAbs, originalBtn + '\n<!-- consumer unauthorized edit -->\n')

    const verifyTamper = runSyncCli(['verify', '--lock', webLock, '--json'])
    assert.notEqual(verifyTamper.status, 0)
    const tamperReport = JSON.parse(verifyTamper.stdout)
    assert.equal(tamperReport.ok, false)
    assert.deepEqual(tamperReport.tamperedFiles, [syncedBtnEntry.localPath])

    const updateBlocked = runSyncCli(['update', '--lock', webLock, '--source', REPO_ROOT])
    assert.notEqual(updateBlocked.status, 0)
    assert.match(updateBlocked.stderr, /local tamper\/integrity errors/)

    // 4. Restore file -> add SfPanel -> diff -> update
    writeFileSync(syncedBtnAbs, originalBtn)
    assert.equal(verifyConsumer({ lock: webLock }).ok, true)

    const addCli = runSyncCli([
      'add',
      '--lock', webLock,
      '--source', REPO_ROOT,
      '--components', 'SfPanel'
    ])
    assert.equal(addCli.status, 0, addCli.stderr)
    const afterAddLock = JSON.parse(readFileSync(webLock, 'utf8'))
    assert.deepEqual(afterAddLock.components.map(c => c.id), ['SfButton', 'SfDialog', 'SfPanel'])
    assert.equal(verifyConsumer({ lock: webLock }).ok, true)

    const diffClean = diffConsumer({ lock: webLock, source: REPO_ROOT })
    assert.equal(diffClean.ok, true)
    assert.equal(diffClean.hasChanges, false)

    const updateClean = updateConsumer({ lock: webLock, source: REPO_ROOT })
    assert.equal(updateClean.ok, true)
    assert.equal(verifyConsumer({ lock: webLock }).ok, true)

    // 5. Also sync night-handheld style into a second Monorepo app (apps/handheld/)
    const handheldAppDir = join(consumerRoot, 'apps/handheld')
    const handheldTarget = join(handheldAppDir, 'src/vendor/style-factory')
    const handheldLock = join(handheldAppDir, 'style-lock.json')
    mkdirSync(handheldAppDir, { recursive: true })
    writeFileSync(join(handheldAppDir, 'package.json'), JSON.stringify({
      name: '@stage2/handheld',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    const initNight = runSyncCli([
      'init',
      '--source', REPO_ROOT,
      '--target', handheldTarget,
      '--lock', handheldLock,
      '--style', 'night-handheld',
      '--components', 'SfButton,SfPanel,SfDialog',
      '--extensions', 'NightHandheldFrame',
      '--no-fonts',
      '--require-stable'
    ])
    assert.equal(initNight.status, 0, initNight.stderr)
    const nightLockDoc = JSON.parse(readFileSync(handheldLock, 'utf8'))
    assert.equal(nightLockDoc.source.requireStable, true)
    assert.equal(nightLockDoc.style.id, 'night-handheld')
    assert.equal(nightLockDoc.style.version, '2.0.0')
    assert.equal(nightLockDoc.style.status, 'Stable')
    assert.ok(nightLockDoc.files.some(f => f.sourcePath === 'styles/night-handheld/v2/skin.css'))
    assert.ok(nightLockDoc.files.some(f => f.sourcePath === 'styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.vue'))
    assert.deepEqual(nightLockDoc.components.map(c => c.id), ['SfButton', 'SfDialog', 'SfPanel'])
    assert.deepEqual(nightLockDoc.extensions.map(e => e.id), ['NightHandheldFrame'])

    const verifyNight = runSyncCli(['verify', '--lock', handheldLock, '--json'])
    assert.equal(verifyNight.status, 0, verifyNight.stderr)
    assert.equal(JSON.parse(verifyNight.stdout).ok, true)

    // 6. Also sync soft-aura Draft contrast style with coral accent (and verify --require-stable blocks Draft)
    const auraAppDir = join(consumerRoot, 'apps/aura')
    const auraTarget = join(auraAppDir, 'src/vendor/style-factory')
    const auraLock = join(auraAppDir, 'style-lock.json')
    mkdirSync(auraAppDir, { recursive: true })
    writeFileSync(join(auraAppDir, 'package.json'), JSON.stringify({
      name: '@stage2/aura',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    assert.throws(
      () => initConsumer({
        source: REPO_ROOT,
        target: auraTarget,
        lock: auraLock,
        style: 'soft-aura',
        components: ['SfButton', 'SfPanel', 'SfDialog'],
        accent: 'coral',
        requireStable: true
      }),
      /--require-stable rejected non-Stable/
    )

    const initAura = runSyncCli([
      'init',
      '--source', REPO_ROOT,
      '--target', auraTarget,
      '--lock', auraLock,
      '--style', 'soft-aura',
      '--accent', 'coral',
      '--components', 'SfButton,SfPanel,SfDialog',
      '--no-fonts'
    ])
    assert.equal(initAura.status, 0, initAura.stderr)
    const auraLockDoc = JSON.parse(readFileSync(auraLock, 'utf8'))
    assert.equal(auraLockDoc.style.id, 'soft-aura')
    assert.equal(auraLockDoc.style.status, 'Draft')
    assert.equal(auraLockDoc.style.businessTheme, 'coral')
    assert.ok(auraLockDoc.files.some(f => f.sourcePath === 'styles/soft-aura/v2/skin.css'))

    const verifyAura = runSyncCli(['verify', '--lock', auraLock, '--json'])
    assert.equal(verifyAura.status, 0, verifyAura.stderr)
    assert.equal(JSON.parse(verifyAura.stdout).ok, true)
  } finally {
    rmSync(consumerRoot, { recursive: true, force: true })
  }
})

test('standalone offline V2 workbench HTML satisfies zero external links, embedded font, and complete third-party notices', () => {
  const standalonePath = join(REPO_ROOT, 'dist-v2/workbench-standalone.html')
  assert.ok(existsSync(standalonePath), 'dist-v2/workbench-standalone.html must exist')
  const html = readFileSync(standalonePath, 'utf8')
  const check = verifyStandaloneHtml(html)
  assert.equal(check.ok, true, check.problems.join('\n'))
})

test('Stage 3 end-to-end consumer sync across two distinct business sandboxes (Business A pomodoro-v2 + Business B reading-v2)', () => {
  const consumerRoot = mkdtempSync(join(tmpdir(), 'sf-v2-stage3-biz-'))
  try {
    // --- Business A: Pomodoro app (apps/pomodoro-v2) with pixel-art + tomato + fonts + SfTimerDisplay auto-expanding SfButton ---
    const pomoDir = join(consumerRoot, 'apps/pomodoro-v2')
    const pomoTarget = join(pomoDir, 'src/vendor/style-factory')
    const pomoLock = join(pomoDir, 'style-lock.json')
    mkdirSync(pomoDir, { recursive: true })
    writeFileSync(join(pomoDir, 'package.json'), JSON.stringify({
      name: '@biz-a/pomodoro-v2',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    const initA = runSyncCli([
      'init',
      '--source', REPO_ROOT,
      '--target', pomoTarget,
      '--lock', pomoLock,
      '--style', 'pixel-art',
      '--accent', 'tomato',
      '--components', 'SfPanel,SfProgress,SfTabs,SfDialog,SfTimerDisplay,SfDateInput',
      '--with-fonts',
      '--require-stable'
    ])
    assert.equal(initA.status, 0, initA.stderr)

    const lockAText = readFileSync(pomoLock, 'utf8')
    const lockA = JSON.parse(lockAText)
    assert.equal(lockA.schemaVersion, 2)
    assert.equal(lockA.style.id, 'pixel-art')
    assert.equal(lockA.style.businessTheme, 'tomato')
    assert.ok(/^[a-f0-9]{64}$/.test(lockA.source.registrySha256))
    assert.ok(lockA.source.commit && lockA.source.commit !== 'unknown')
    // Auto-expanded internalDeps: SfButton added alongside 6 requested items
    assert.deepEqual(
      lockA.components.map(c => c.id),
      ['SfButton', 'SfDateInput', 'SfDialog', 'SfPanel', 'SfProgress', 'SfTabs', 'SfTimerDisplay']
    )
    assert.ok(lockA.requiredNpmDeps.vue)
    assert.ok(lockA.requiredNpmDeps['reka-ui'])
    assert.ok(lockA.assets.some(a => a.id === 'fusion-pixel-12-zh-hans' && a.license === 'OFL-1.1'))
    assert.ok(!lockAText.includes(REPO_ROOT), 'Business A style-lock.json must never leak source absolute path')

    const noticesA = readFileSync(join(pomoDir, lockA.noticesFile), 'utf8')
    assert.ok(noticesA.includes('Reka UI'))
    assert.ok(noticesA.includes('SIL OPEN FONT LICENSE'))

    const indexAText = readFileSync(join(pomoTarget, 'index.ts'), 'utf8')
    for (const id of ['SfButton', 'SfDateInput', 'SfDialog', 'SfPanel', 'SfProgress', 'SfTabs', 'SfTimerDisplay']) {
      assert.ok(indexAText.includes(`export { default as ${id} }`), `index.ts missing export ${id}`)
    }

    const verifyAOk = runSyncCli(['verify', '--lock', pomoLock, '--json'])
    assert.equal(verifyAOk.status, 0, verifyAOk.stderr)
    const verifyAJson = JSON.parse(verifyAOk.stdout)
    assert.equal(verifyAJson.ok, true)
    assert.deepEqual(verifyAJson.tamperedFiles, [])
    assert.deepEqual(verifyAJson.missingDependencies, [])

    // Tamper SfTimerDisplay.vue -> blocked by verify --json and update
    const timerEntry = lockA.files.find(f => f.sourcePath === 'core/blocks/SfTimerDisplay/SfTimerDisplay.vue')
    assert.ok(timerEntry)
    const timerAbs = join(pomoDir, timerEntry.localPath)
    const origTimer = readFileSync(timerAbs, 'utf8')
    writeFileSync(timerAbs, origTimer + '\n<!-- unauthorized consumer timer hack -->\n')

    const verifyATamper = runSyncCli(['verify', '--lock', pomoLock, '--json'])
    assert.notEqual(verifyATamper.status, 0)
    const tamperAJson = JSON.parse(verifyATamper.stdout)
    assert.equal(tamperAJson.ok, false)
    assert.deepEqual(tamperAJson.tamperedFiles, [timerEntry.localPath])

    const updateABlocked = runSyncCli(['update', '--lock', pomoLock, '--source', REPO_ROOT])
    assert.notEqual(updateABlocked.status, 0)
    assert.match(updateABlocked.stderr, /local tamper\/integrity errors/)

    writeFileSync(timerAbs, origTimer)
    assert.equal(verifyConsumer({ lock: pomoLock }).ok, true)

    // --- Business B: Reading check-in app (apps/reading-v2) with night-handheld + 6 core molds + 2 handheld extensions ---
    const readingDir = join(consumerRoot, 'apps/reading-v2')
    const readingTarget = join(readingDir, 'src/vendor/style-factory')
    const readingLock = join(readingDir, 'style-lock.json')
    mkdirSync(readingDir, { recursive: true })
    writeFileSync(join(readingDir, 'package.json'), JSON.stringify({
      name: '@biz-b/reading-v2',
      dependencies: { vue: '3.5.33', 'reka-ui': '2.12.0' }
    }, null, 2))

    const initB = runSyncCli([
      'init',
      '--source', REPO_ROOT,
      '--target', readingTarget,
      '--lock', readingLock,
      '--style', 'night-handheld',
      '--components', 'SfPanel,SfInput,SfSelect,SfCheckbox,SfProgress,SfDialog',
      '--extensions', 'NightHandheldFrame,NightMilestone',
      '--no-fonts',
      '--require-stable'
    ])
    assert.equal(initB.status, 0, initB.stderr)

    const lockBText = readFileSync(readingLock, 'utf8')
    const lockB = JSON.parse(lockBText)
    assert.equal(lockB.style.id, 'night-handheld')
    assert.deepEqual(
      lockB.components.map(c => c.id),
      ['SfButton', 'SfCheckbox', 'SfDialog', 'SfInput', 'SfPanel', 'SfProgress', 'SfSelect']
    )
    assert.deepEqual(lockB.extensions.map(e => e.id), ['NightHandheldFrame', 'NightMilestone'])
    assert.ok(!lockBText.includes(REPO_ROOT), 'Business B style-lock.json must never leak source absolute path')
    for (const entry of [...lockB.files, ...lockB.generatedFiles]) {
      assert.ok(!isAbsolute(entry.localPath), `Absolute localPath leaked in Business B: ${entry.localPath}`)
    }

    const indexBText = readFileSync(join(readingTarget, 'index.ts'), 'utf8')
    for (const id of ['SfButton', 'SfPanel', 'SfInput', 'SfSelect', 'SfCheckbox', 'SfProgress', 'SfDialog', 'NightHandheldFrame', 'NightMilestone']) {
      assert.ok(indexBText.includes(`export { default as ${id} }`), `Business B index.ts missing export ${id}`)
    }

    // add -> diff -> update -> verify --json full loop on Business B
    const addB = runSyncCli([
      'add',
      '--lock', readingLock,
      '--source', REPO_ROOT,
      '--components', 'SfTabs'
    ])
    assert.equal(addB.status, 0, addB.stderr)
    const afterAddB = JSON.parse(readFileSync(readingLock, 'utf8'))
    assert.ok(afterAddB.components.some(c => c.id === 'SfTabs'))

    const diffB = diffConsumer({ lock: readingLock, source: REPO_ROOT })
    assert.equal(diffB.ok, true)
    assert.equal(diffB.hasChanges, false)

    const updateB = updateConsumer({ lock: readingLock, source: REPO_ROOT })
    assert.equal(updateB.ok, true)

    const verifyB = runSyncCli(['verify', '--lock', readingLock, '--json'])
    assert.equal(verifyB.status, 0, verifyB.stderr)
    const verifyBJson = JSON.parse(verifyB.stdout)
    assert.equal(verifyBJson.ok, true)
    assert.deepEqual(verifyBJson.tamperedFiles, [])
    assert.deepEqual(verifyBJson.missingFiles, [])
    assert.deepEqual(verifyBJson.missingLicenses, [])
    assert.deepEqual(verifyBJson.missingDependencies, [])
  } finally {
    rmSync(consumerRoot, { recursive: true, force: true })
  }
})

test('skills/style-consumer/scripts/inspect-style.mjs supports V2 registry (schemaVersion: 2), verifies hashes, allows Stable styles under --require-stable, and still blocks Draft soft-aura', () => {
  const pixel = inspectStyle(REPO_ROOT, 'pixel-art', { registry: 'v2/registry.json', requireStable: true })
  assert.equal(pixel.schemaVersion, 2)
  assert.equal(pixel.factoryVersion, '2.0.0')
  assert.equal(pixel.style.id, 'pixel-art')
  assert.equal(pixel.style.version, '2.0.0')
  assert.equal(pixel.style.status, 'Stable')
  assert.equal(pixel.style.productionReady, true)
  assert.deepEqual(pixel.style.businessThemes, ['tomato'])
  assert.ok(pixel.runtimeContract.vue)
  assert.ok(pixel.runtimeContract['reka-ui'])
  assert.equal(pixel.core.components.length, 9)
  assert.equal(pixel.core.blocks.length, 1)
  assert.equal(pixel.core.blocks[0].id, 'SfTimerDisplay')
  assert.equal(pixel.assets.length, 1)
  assert.equal(pixel.assets[0].status, 'Stable')
  assert.ok(pixel.verifiedHashes >= 35)

  const handheld = inspectStyle(REPO_ROOT, 'night-handheld', { registry: 'v2/registry.json', requireStable: true })
  assert.equal(handheld.schemaVersion, 2)
  assert.equal(handheld.style.id, 'night-handheld')
  assert.equal(handheld.style.version, '2.0.0')
  assert.equal(handheld.style.status, 'Stable')
  assert.equal(handheld.style.productionReady, true)
  assert.deepEqual(handheld.extensions.map(e => e.id), ['NightHandheldFrame', 'NightMilestone'])

  const softAura = inspectStyle(REPO_ROOT, 'soft-aura', { registry: 'v2/registry.json' })
  assert.equal(softAura.style.status, 'Draft')
  assert.equal(softAura.style.directionConfirmed, false)
  assert.equal(softAura.style.productionReady, false)

  // --require-stable still accurately rejects Draft soft-aura
  assert.throws(
    () => inspectStyle(REPO_ROOT, 'soft-aura', { registry: 'v2/registry.json', requireStable: true }),
    /not Stable/
  )

  // CLI mode with --registry v2/registry.json --require-stable
  const cliOut = execFileSync(
    process.execPath,
    [join(REPO_ROOT, 'skills/style-consumer/scripts/inspect-style.mjs'), REPO_ROOT, 'night-handheld', '--registry', 'v2/registry.json', '--require-stable'],
    { encoding: 'utf8' }
  )
  const parsedCli = JSON.parse(cliOut)
  assert.equal(parsedCli.schemaVersion, 2)
  assert.equal(parsedCli.style.status, 'Stable')
  assert.equal(parsedCli.extensions.length, 2)

  // Tamper check on V2 registry file hash
  const sandbox = createTempFactorySandbox()
  try {
    buildTokens({ root: sandbox })
    scaffoldComponent({ root: sandbox, name: 'SfProbe', engine: 'native' })
    buildRegistry({ root: sandbox })
    const okBefore = inspectStyle(sandbox, 'pixel-art', { registry: 'v2/registry.json' })
    assert.equal(okBefore.schemaVersion, 2)

    const probeVue = join(sandbox, 'core/components/SfProbe/SfProbe.vue')
    writeFileSync(probeVue, readFileSync(probeVue, 'utf8') + '\n<!-- tampered -->\n')
    assert.throws(
      () => inspectStyle(sandbox, 'pixel-art', { registry: 'v2/registry.json' }),
      /File hash mismatch/
    )
  } finally {
    rmSync(sandbox, { recursive: true, force: true })
  }
})
