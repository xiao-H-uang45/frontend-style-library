import { JSDOM } from 'jsdom'
// Node 25's global localStorage shadows Vitest's populated window alias.
// Select a real jsdom origin-scoped Storage explicitly (not a browser claim).
const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage
Object.defineProperty(window, 'localStorage', { configurable: true, value: storage })
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
// jsdom does not implement the native modal methods. Tests spy on these named
// substitutes only to check Vue open/close state; browser behavior stays pending.
Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, writable: true, value() {} })
Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, writable: true, value() {} })
