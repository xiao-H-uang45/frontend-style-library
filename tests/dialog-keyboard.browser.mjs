// Real-browser helper. Pass a CUA tab and pressKey(key) bound to that same tab.
// Calling this while an unsaved dialog is open only navigates focus; it does not submit.
export async function inspectDialogFocus(tab) {
  return tab.playwright.evaluate(() => {
    const modal = document.querySelector('dialog:modal')
    const active = document.activeElement
    return {
      modalOpen: !!modal,
      tag: active?.tagName ?? null,
      id: active?.id ?? null,
      label: active?.getAttribute('aria-label') ?? null,
      text: active?.textContent?.slice(0, 80) ?? null,
      insideModal: !!modal?.contains(active),
      // BODY does not identify browser-chrome focus, so retain it as unresolved.
      bodyBoundary: active === document.body,
      backgroundControlFocused: !!active && active !== document.body && !modal?.contains(active)
    }
  })
}

export async function traceDialogKeyboard(tab, pressKey, keys) {
  const initial = await inspectDialogFocus(tab)
  if (!initial.modalOpen || !initial.insideModal) throw new Error('Start with focus inside an open native modal')
  const steps = []
  for (const key of keys) {
    await pressKey(key)
    steps.push({ key, ...await inspectDialogFocus(tab) })
  }
  return {
    initial, steps,
    backgroundControlFocused: steps.some(step => step.backgroundControlFocused),
    strictCycle: steps.every(step => step.insideModal) ? 'passed-in-sampled-steps' : 'not-passed',
    scope: 'sampled focus navigation only; not proof of cross-browser inert, mouse isolation, or accessibility compliance'
  }
}
