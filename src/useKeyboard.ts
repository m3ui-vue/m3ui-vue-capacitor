import { getCurrentScope, onScopeDispose, readonly, ref, type Ref } from 'vue'
import { Keyboard } from '@capacitor/keyboard'
import type { PluginListenerHandle } from '@capacitor/core'

export interface KeyboardState {
  /** Whether the on-screen keyboard is up (it turns true as it starts to open) */
  visible: Readonly<Ref<boolean>>
  /** Its height in px while up, 0 otherwise */
  height: Readonly<Ref<number>>
}

// One set of listeners for the whole app, however many components ask
const visible = ref(false)
const height = ref(0)
let users = 0
let handles: Promise<PluginListenerHandle>[] = []

function set(up: boolean, px: number) {
  visible.value = up
  height.value = px
  document.documentElement.classList.toggle('m3-keyboard-open', up)
}

function start() {
  handles = [
    Keyboard.addListener('keyboardWillShow', ({ keyboardHeight }) => set(true, keyboardHeight)),
    Keyboard.addListener('keyboardWillHide', () => set(false, 0)),
  ]
}

function stop() {
  handles.forEach((h) => void h.then((x) => x.remove()).catch(() => {}))
  handles = []
  set(false, 0)
}

/**
 * The on-screen keyboard, live: hide a bottom bar or a FAB while it's up (the page itself already shrinks above it).
 * While anyone listens, `<html>` carries `m3-keyboard-open` for CSS. Inside a component (or any effect scope) it
 * stops with the last one
 */
export function useKeyboard(): KeyboardState {
  if (typeof window !== 'undefined') {
    if (users++ === 0) start()
    if (getCurrentScope()) onScopeDispose(() => --users === 0 && stop())
  }
  return { visible: readonly(visible), height: readonly(height) }
}

/** Closes the on-screen keyboard (blurring the field, so it doesn't come back on its own) */
export function hideKeyboard(): Promise<void> {
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  return Keyboard.hide().catch(() => {})
}
