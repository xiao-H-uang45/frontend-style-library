import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Diagnostic copies only. Production HTML and component sources stay unchanged.
const outputRoot = resolve('.local/browser-qa')
mkdirSync(outputRoot, { recursive: true })
const observer = `<script>
(() => {
  const output = document.createElement('pre')
  output.id = 'qa-state'
  output.setAttribute('aria-label', 'Browser QA observations')
  document.body.append(output)
  const trace = []
  const originalTitle = document.title
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function observe(event) {
    const active = document.activeElement
    const modal = document.querySelector('dialog:modal')
    const button = document.querySelector('.sf-button')
    const style = button && getComputedStyle(button)
    trace.push({event, tag: active?.tagName, id: active?.id,
      label: active?.getAttribute('aria-label'), text: active?.textContent?.slice(0, 25),
      documentFocused: document.hasFocus(), insideModal: !!modal?.contains(active), modal: !!modal,
      reducedMotion: motion.matches,
      transitionDuration: style?.transitionDuration,
      motionToken: style?.getPropertyValue('--sf-motion-fast').trim() ?? null})
    if (style) {
      const pseudoDuration = getComputedStyle(button, '::after').transitionDuration
      document.title = originalTitle + ' | QA reduce=' + motion.matches
        + ' button=' + style.transitionDuration + ' pseudo=' + pseudoDuration
    }
    output.textContent = JSON.stringify(trace.slice(-32), null, 2)
  }
  for (const name of ['focusin', 'focusout', 'keydown']) {
    document.addEventListener(name, event => {
      if (name !== 'keydown' || event.key === 'Tab') {
        setTimeout(() => observe(name === 'keydown' ? (event.shiftKey ? 'Shift+Tab' : 'Tab') : name), 0)
      }
    }, true)
  }
  window.addEventListener('blur', () => observe('window-blur'))
  window.addEventListener('focus', () => observe('window-focus'))
  window.addEventListener('load', () => observe('ready'))
  motion.addEventListener('change', () => observe('motion-change'))
  observe('loaded')
})()
</script>`

for (const [source, output] of [
  ['task-manager.html', 'task-focus.html'],
  ['pomodoro.html', 'pom-focus.html'],
  ['component-workbench.html', 'workbench-focus.html']
]) {
  const html = readFileSync(source, 'utf8')
  if (!html.includes('</body>')) throw new Error(`Missing body terminator: ${source}`)
  writeFileSync(resolve(outputRoot, output), html.replace('</body>', observer + '</body>'))
  console.log(`Created diagnostic copy: .local/browser-qa/${output}`)
}
