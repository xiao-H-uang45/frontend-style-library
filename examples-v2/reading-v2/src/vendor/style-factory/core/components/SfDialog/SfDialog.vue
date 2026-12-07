<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle
} from 'reka-ui'
import SfButton from '../SfButton/SfButton.vue'

export interface SfDialogProps {
  title: string
  description?: string
  closeLabel?: string
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<SfDialogProps>(), {
  closeLabel: '关闭',
  closeOnBackdrop: true
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  close: []
}>()

const anchorEl = ref<HTMLElement | null>(null)
const resolvedTheme = ref<string | null>(null)
const resolvedAccent = ref<string | null>(null)
const resolvedReducedMotion = ref<string | null>(null)

let returnFocusTarget: HTMLElement | null = null
let themeObserver: MutationObserver | null = null

const THEME_HOST_SELECTOR = '.sf-theme, [data-sf-theme], [data-sf-portal-theme]'

function extractThemeId(host: Element | null): string | null {
  if (!host) return null
  const explicit = host.getAttribute('data-sf-theme') || host.getAttribute('data-sf-portal-theme')
  if (explicit && explicit.trim()) return explicit.trim()
  for (const cls of Array.from(host.classList)) {
    if (cls === 'sf-theme') continue
    if (cls === 'sf-theme-meadow') return 'pixel-art'
    if (cls.startsWith('sf-theme-')) return cls.slice('sf-theme-'.length)
  }
  return null
}

function findThemeHost(): Element | null {
  const fromAnchor = anchorEl.value?.closest(THEME_HOST_SELECTOR) ?? null
  if (fromAnchor) return fromAnchor
  const active = typeof document !== 'undefined' ? document.activeElement : null
  if (active && active !== document.body && !active.closest('[data-sf-component="dialog"][data-sf-part="root"]')) {
    return active.closest(THEME_HOST_SELECTOR)
  }
  return null
}

function syncPortalTheme() {
  const themeHost = findThemeHost()
  resolvedTheme.value = extractThemeId(themeHost)

  const accentHost =
    anchorEl.value?.closest('[data-sf-accent]') ??
    themeHost?.closest('[data-sf-accent]') ??
    null
  const accentAttr = accentHost?.getAttribute('data-sf-accent')
  resolvedAccent.value = accentAttr && accentAttr.trim() ? accentAttr.trim() : null

  const motionHost =
    anchorEl.value?.closest('[data-sf-reduced-motion]') ??
    themeHost?.closest('[data-sf-reduced-motion]') ??
    null
  const motionAttr = motionHost?.getAttribute('data-sf-reduced-motion')
  resolvedReducedMotion.value = motionAttr && motionAttr.trim() ? motionAttr.trim() : null

  return themeHost
}

function disconnectObserver() {
  if (themeObserver) {
    themeObserver.disconnect()
    themeObserver = null
  }
}

function observeThemeHost(host: Element | null) {
  disconnectObserver()
  if (!host || typeof MutationObserver === 'undefined') return
  themeObserver = new MutationObserver(() => {
    syncPortalTheme()
  })
  themeObserver.observe(host, {
    attributes: true,
    attributeFilter: ['class', 'data-sf-theme', 'data-sf-portal-theme', 'data-sf-accent', 'data-sf-reduced-motion']
  })
}

const portalThemeClasses = computed<string[]>(() => {
  const classes = ['sf-dialog__portal']
  if (resolvedTheme.value) {
    classes.push('sf-theme', `sf-theme-${resolvedTheme.value}`)
  }
  return classes
})

const dialogState = computed<'open' | 'closed'>(() => (open.value ? 'open' : 'closed'))

const contentAriaAttrs = computed<Record<string, string | undefined>>(() =>
  props.description ? {} : { 'aria-describedby': undefined }
)

function handleOpenChange(nextOpen: boolean) {
  open.value = nextOpen
}

function handleOutsideInteraction(event: Event) {
  if (!props.closeOnBackdrop) {
    event.preventDefault()
  }
}

function handleCloseAutoFocus(event: Event) {
  if (returnFocusTarget?.isConnected) {
    event.preventDefault()
    returnFocusTarget.focus()
  }
  returnFocusTarget = null
}

watch(
  open,
  (nextOpen, prevOpen) => {
    if (nextOpen) {
      if (!prevOpen && typeof document !== 'undefined') {
        const active = document.activeElement
        if (active instanceof HTMLElement && active !== document.body) {
          returnFocusTarget = active
        }
      }
      const host = syncPortalTheme()
      observeThemeHost(host)
    } else {
      disconnectObserver()
      if (prevOpen) {
        emit('close')
      }
    }
  },
  { flush: 'sync' }
)

onMounted(() => {
  const host = syncPortalTheme()
  if (open.value) {
    observeThemeHost(host)
  }
})

onBeforeUnmount(() => {
  disconnectObserver()
  returnFocusTarget = null
})
</script>

<template>
  <span ref="anchorEl" class="sf-dialog__anchor" hidden aria-hidden="true" />
  <DialogRoot :open="open" :modal="true" @update:open="handleOpenChange">
    <DialogPortal>
      <div
        :class="portalThemeClasses"
        :data-sf-portal-theme="resolvedTheme || undefined"
        :data-sf-theme="resolvedTheme || undefined"
        :data-sf-accent="resolvedAccent || undefined"
        :data-sf-reduced-motion="resolvedReducedMotion || undefined"
        data-sf-component="dialog"
        data-sf-part="root"
        :data-sf-state="dialogState"
      >
        <DialogOverlay
          class="sf-dialog__overlay"
          data-sf-component="dialog"
          data-sf-part="overlay"
          :data-sf-state="dialogState"
        />
        <DialogContent
          class="sf-dialog__content"
          data-sf-component="dialog"
          data-sf-part="content"
          :data-sf-state="dialogState"
          v-bind="contentAriaAttrs"
          @pointer-down-outside="handleOutsideInteraction"
          @interact-outside="handleOutsideInteraction"
          @close-auto-focus="handleCloseAutoFocus"
        >
          <header class="sf-dialog__header" data-sf-part="header">
            <DialogTitle class="sf-dialog__title" data-sf-part="title">{{ title }}</DialogTitle>
            <span class="sf-dialog__close-wrap" data-sf-part="close">
              <DialogClose as-child>
                <SfButton
                  class="sf-dialog__close"
                  type="button"
                  variant="secondary"
                  :aria-label="closeLabel"
                >
                  ×
                </SfButton>
              </DialogClose>
            </span>
          </header>

          <DialogDescription
            v-if="description"
            class="sf-dialog__description"
            data-sf-part="description"
          >
            {{ description }}
          </DialogDescription>

          <div class="sf-dialog__body" data-sf-part="body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="sf-dialog__footer" data-sf-part="footer">
            <slot name="footer" />
          </footer>
        </DialogContent>
      </div>
    </DialogPortal>
  </DialogRoot>
</template>
