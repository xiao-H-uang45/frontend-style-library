import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import postcss from 'postcss'

const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const json = p => JSON.parse(fs.readFileSync(p, 'utf8'))
const plan = json('consumption-plan.json')
const index = json('style-library/styles/pixel-art/component-index.json')
const manifest = json('style-library/styles/pixel-art/assets-manifest.json')
const css = postcss.parse(fs.readFileSync('src/app.css', 'utf8'), { from: 'src/app.css' })
const target = /^(?:color|background(?:-color)?|(?:border(?:-(?:top|right|bottom|left))?)(?:-(?:color|width|radius))?|font-(?:size|family|weight)|line-height|(?:margin|padding)(?:-(?:top|right|bottom|left))?|(?:row-|column-)?gap|box-shadow|filter|outline(?:-offset)?|transition(?:-duration)?|animation-duration|width|height|min-(?:width|height)|max-(?:width|height)|top|right|bottom|left)$/
const audit = { files: ['src/app.css', 'src/App.vue (SVG presentation attributes)'], scope: 'Application-owned color, typography, spacing, border, shadow, motion, control dimensions and SVG fill declarations. Imported immutable library files recorded by hash, excluded from application denominator.', eligible: 0, tokenized: 0, coverage: 0, violations: [], exemptions: [] }
css.walkDecls(d => {
  if (!target.test(d.prop)) return
  const record = { file: 'src/app.css', line: d.source.start.line, property: d.prop, value: d.value }
  if (/var\(--sf-/.test(d.value)) { audit.eligible++; audit.tokenized++; return }
  if (/^(?:(?:0|none|auto|inherit|100%|100vh)\s*)+$/.test(d.value)) { audit.exemptions.push({ ...record, reason: 'Zero/reset/inheritance or container-relative geometry' }); return }
  audit.eligible++
  audit.violations.push(record)
})
css.walkAtRules('media', rule => {
  if (/max-width/.test(rule.params)) audit.exemptions.push({ file: 'src/app.css', line: rule.source.start.line, value: rule.params, reason: rule.params.includes('48rem') ? 'Documented compact breakpoint; CSS queries cannot resolve custom properties' : 'App-specific intermediate 64rem overview rearrangement; CSS query syntax limitation. Candidate responsive token suggestion.' })
})
const appSource = fs.readFileSync('src/App.vue', 'utf8')
for (const [, prop, value] of appSource.matchAll(/\b(fill|stroke)="([^"]+)"/g)) {
  audit.eligible++
  if (value.startsWith('var(--sf-')) audit.tokenized++
  else audit.violations.push({ file: 'src/App.vue', property: prop, value })
}
audit.exemptions.push({ file: 'src/App.vue', reason: 'Original functional book mark: SVG viewBox/path integer coordinates are drawing geometry, colors use art tokens.' }, { file: 'src/app.css', reason: 'Grid column ratios, minmax(0,1fr), 1/-1 spans, flex factors, z-index, clip-path/translate percentages, structural display/position/overflow declarations are layout geometry or behavior, outside design-value denominator.' })
audit.coverage = audit.eligible ? audit.tokenized / audit.eligible : null
const appNativeControls = [...appSource.matchAll(/<(button|input|select|dialog)\b/g)].map(m => m[1])
const components = index.components.filter(c => plan.applicableExistingKinds.includes(c.id)).map(c => ({ id: c.id, version: c.version, sourcePath: `style-library/${c.path}`, consumedPath: `style-library/${c.path}`, sha256: hash(`style-library/${c.path}`), mode: 'direct source import; unmodified' }))
const allStyleFiles = []
function walk(dir) { for (const row of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, row.name); if (row.isDirectory()) walk(p); else allStyleFiles.push({ path: p, sha256: hash(p) }) } }
walk('style-library')
const result = json('reports/tests.json')
const allPassed = result.success === true
const interactionEvidence = {
  empty: 'tests/app.test.js: starts empty; disabled reset', create: 'tests/app.test.js: validated creation and saved payload', validate: 'tests/tasks.test.js boundary lengths, real calendar dates and inherited-priority-key rejection; app invalid fields and focus', edit: 'tests/app.test.js: edit and cancel; metadata updates', complete: 'tests/app.test.js: toggle complete/reopen; 100%/0% overall progress', delete: 'tests/app.test.js: confirmation and cancel', keyword: 'tests/tasks.test.js + tests/app.test.js: title/course search', course: 'tests/tasks.test.js + tests/app.test.js: exact course/combined filtering', status: 'tests/tasks.test.js + tests/app.test.js: pending/completed', due: 'tests/tasks.test.js: overdue/today/next7/none and boundary semantics; app undated filter', combine: 'tests/app.test.js: no-results, combined search/course and reset', persist: 'tests/tasks.test.js: Storage round trip/corrupt/quota failure; app unmount/remount. Malformed, unknown-version and empty archives preserved byte-for-byte after in-memory create/edit/toggle/delete. Real browser refresh still pending this agent.', long: 'tests/app.test.js: long Chinese and escaped HTML; no DOM truncation. Visual overflow still pending.'
}
const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  consumedStyle: { id: 'pixel-art', variant: 'meadow', version: index.version, status: 'Candidate', sourceIntegrity: 'No existing style-library component, token or index edited; direct imports. All source files fingerprinted below.' },
  implementationPlan: { path: 'consumption-plan.json', sha256: hash('consumption-plan.json') },
  components,
  copiedStyleFiles: [],
  sourceStyleFiles: allStyleFiles,
  reuse: { denominatorScope: 'Frozen applicableExistingKinds: suitable existing component kinds, not instances or all library components. Tabs has no separate panel need; timer outside business.', applicable: plan.applicableExistingKinds.length, reused: components.length, ratio: components.length / plan.applicableExistingKinds.length, target: 0.8 },
  tokenAudit: audit,
  duplicateImplementations: appNativeControls.length ? appNativeControls : [],
  duplicationMethod: 'App imports all seven generic controls from library entry. No app-native button/input/select/dialog or copied base-control styles; app CSS only adds business layout and scoped responsive sizes.',
  assets: [...manifest.assets.map(a => ({ path: `style-library/${a.path}`, source: a.source, license: a.license, evidence: a.licenses.map(p => `style-library/${p}`), sha256: hash(`style-library/${a.path}`), export: 'Font bytes inline; font/OFL/upstream license text embedded in template#third-party-licenses' })), { path: 'src/App.vue#brand-mark', source: 'Original app-authored functional book mark', license: 'Project original artwork', evidence: 'SVG integer coordinates, token art colors; no third-party scene/sprite/reference art' }, { path: 'node_modules/vue', source: 'Vue 3.5.33', license: 'MIT', evidence: 'node_modules/vue/LICENSE; embedded unchanged in exported HTML' }],
  unauthorizedAssets: 0,
  interactions: plan.criticalInteractions.map(i => ({ ...i, status: interactionEvidence[i.id] && allPassed ? 'passed' : 'not-run', layer: interactionEvidence[i.id] ? 'unit/DOM only' : 'real browser', evidence: interactionEvidence[i.id] || 'No browser tools/server used by implementation agent; main session to verify.' })),
  interactionSummary: { passed: allPassed ? Object.keys(interactionEvidence).length : 0, denominator: plan.criticalInteractions.length, ratio: allPassed ? Object.keys(interactionEvidence).length / plan.criticalInteractions.length : 0, target: 1, note: '13/15 is unit/DOM coverage. Not full browser acceptance; keyboard/responsive remain in denominator.' },
  visual: { status: 'not-run', screenshots: [], viewports: [], issues: [], humanAcceptance: 'pending', note: 'Main session owns real browser checks; no fabricated screenshot/acceptance. CSS covers 48rem compact and 64rem intermediate layouts, reduced motion.' },
  businessOnly: plan.businessOnly,
  returnCandidates: [
    { id: 'SfDateInput', status: 'Candidate suggestion only; not written to registry', gap: 'SfInput supported types omit date, name/inputmode/autocomplete and arbitrary native-input attrs.', presentSolution: 'Use unchanged SfInput text with YYYY-MM-DD helper and strict calendar validation.', proposedContract: 'Native date support + v-model ISO string + label/help/error + min/max + empty semantics; evaluate keyboard, locale display, mobile picker, validation and focus in real browsers.' },
    { id: 'SfStatusTag', status: 'Candidate suggestion only', gap: 'Repeated course/priority/status metadata may benefit from text-plus-semantic-tone tag.', presentSolution: 'Local noninteractive semantic text; no control reimplementation.', proposedContract: 'Text/tone slots with warning/success/neutral tokens; long Chinese wrapping and contrast verification.' },
    { id: 'responsive-wide-breakpoint', status: 'Candidate suggestion only', gap: 'Multi-card overview needs intermediate rearrangement at 64rem.', presentSolution: 'Scoped app CSS breakpoint with explicit exemption.', proposedContract: 'Add wide breakpoint token only after more consumers and desktop/mobile evidence.' }
  ],
  validation: { tests: { status: allPassed ? 'passed' : 'failed', command: 'npm test -- --reporter=default --reporter=json --outputFile=reports/tests.json', tests: result.numTotalTests, passed: result.numPassedTests, evidence: 'reports/tests.json', nativeDialog: 'showModal/close state substitutes explicitly marked. No focus-trap/inert browser claim.' }, build: { status: fs.existsSync('task-manager.html') ? 'passed' : 'not-run', command: 'npm run build', artifact: 'task-manager.html', bytes: fs.statSync('task-manager.html').size, sha256: hash('task-manager.html'), externalRuntimeAssets: 0 } },
  limitations: ['Style remains 0.1.0-candidate.4, not Stable.', 'Real browser desktop/mobile layout, native dialog Escape/focus/inert, actual font rendering/loading, touch and reduced-motion checks are pending main session.', 'No user visual acceptance yet.', 'Date entry uses ISO text rather than native date picker; requirement supported by validation.', 'Local-only storage; no cross-device sync. file:// persistence depends on browser; failures surface in UI.', 'Full SFC TypeScript checking not run; app JS modules and Vite production compilation passed.']
}
if (fs.existsSync('reports/tests-initial.json') && fs.existsSync('reports/tests-boundary-before-fix.json')) {
  const initial = json('reports/tests-initial.json')
  const beforeFix = json('reports/tests-boundary-before-fix.json')
  report.validation.history = [
    { phase: 'initial suite', tests: initial.numTotalTests, passed: initial.numPassedTests, status: initial.success ? 'passed' : 'failed', evidence: 'reports/tests-initial.json', limitation: '15 tests passed but archive-after-first-mutation preservation was not covered. Initial test expected replacement after explicit mutation; this did not protect the original archive.' },
    { phase: 'boundary regression before fix', tests: beforeFix.numTotalTests, passed: beforeFix.numPassedTests, failed: beforeFix.numFailedTests, status: beforeFix.success ? 'passed' : 'failed', evidence: 'reports/tests-boundary-before-fix.json', finding: 'Malformed/unknown-version archives were overwritten on first create; empty-string archive was treated as missing.' },
    { phase: 'after minimal persistence fix', tests: result.numTotalTests, passed: result.numPassedTests, status: allPassed ? 'passed' : 'failed', evidence: 'reports/tests.json', finding: 'Read failure locks persistence for this mount. Original bytes remain untouched through all CRUD; warning and announcements state memory-only operation.' }
  ]
  report.validation.boundaryReview = { inheritedPriorityKeys: 'Actual lookup of toString returns a function and __proto__ returns an object; existing Object.hasOwn validation rejects both. Added regression test; no priority-source change needed in this review.', archiveProtection: 'Initial read now distinguishes absent key (null) from an invalid empty string. Unreadable/unknown-version archive disables all writes for this mount; CRUD remains in memory with clear loss-on-refresh warning.', visualChanges: 'None; library files and app CSS unchanged during correction. CSS artifact hash remains style-BhNXktti.css.' }
}
fs.mkdirSync('reports', { recursive: true })
fs.writeFileSync('reports/token-audit.json', JSON.stringify(audit, null, 2) + '\n')
fs.writeFileSync('consumption-report.json', JSON.stringify(report, null, 2) + '\n')
console.log(`Reuse ${components.length}/${plan.applicableExistingKinds.length}; tokens ${audit.tokenized}/${audit.eligible} (${Math.round(audit.coverage * 100)}%); ${audit.violations.length} violations; ${appNativeControls.length} duplicated native controls; tests ${result.numPassedTests}/${result.numTotalTests}; browser pending.`)
if (audit.violations.length || appNativeControls.length || !allPassed) process.exitCode = 1
