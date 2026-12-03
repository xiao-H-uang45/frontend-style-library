// Vitest aliases window to the Node global. Node 26's own localStorage getter
// otherwise masks jsdom storage and returns undefined without a storage file.
// Bind the actual jsdom Storage implementation; do not use a custom storage mock.
const testWindow = (globalThis as any).jsdom?.window
if (testWindow) {
  Object.defineProperty(globalThis, 'localStorage', { configurable:true, get:()=>testWindow.localStorage })
  Object.defineProperty(globalThis, 'Storage', { configurable:true, value:testWindow.Storage })
}
// jsdom has no native dialog top layer. This double tests component synchronization
// only; it is NOT evidence for browser focus trapping, backdrop, or keyboard behavior.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); this.dispatchEvent(new Event('close')) }
}
