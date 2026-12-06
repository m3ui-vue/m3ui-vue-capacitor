import { describe, it, expect, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import type { PermissionState } from '@capacitor/core'

const kb = vi.hoisted(() => ({ listeners: {} as Record<string, (i?: { keyboardHeight: number }) => void>, removed: 0, hide: vi.fn(() => Promise.resolve()) }))
vi.mock('@capacitor/keyboard', () => ({
  Keyboard: {
    hide: kb.hide,
    addListener: (n: string, fn: (i?: { keyboardHeight: number }) => void) => {
      kb.listeners[n] = fn
      return Promise.resolve({ remove: () => { kb.removed++; delete kb.listeners[n] } })
    },
  },
}))

const { usePermission } = await import('../usePermission')
const { useKeyboard, hideKeyboard } = await import('../keyboard')
const flush = () => new Promise((r) => setTimeout(r))

function fakePlugin(initial: PermissionState, answer: PermissionState) {
  let state = initial
  return {
    check: vi.fn(() => Promise.resolve(state)),
    request: vi.fn(() => Promise.resolve((state = answer))),
  }
}

describe('usePermission', () => {
  it('granted already: no prompt, no request', async () => {
    const p = fakePlugin('granted', 'granted')
    const perm = usePermission(p)
    expect(await perm.ask()).toBe(true)
    expect(perm.prompt.value.modelValue).toBe(false)
    expect(p.request).not.toHaveBeenCalled()
  })

  it('explains first, then asks the system on Continue', async () => {
    const p = fakePlugin('prompt', 'granted')
    const perm = usePermission(p)
    const asked = perm.ask()
    await flush()
    expect(perm.prompt.value.modelValue).toBe(true)
    expect(p.request).not.toHaveBeenCalled()
    ;(perm.prompt.value['onUpdate:modelValue'] as (v: boolean) => void)(false)
    ;(perm.prompt.value.onAllow as () => void)()
    expect(await asked).toBe(true)
    expect(perm.state.value).toBe('granted')
  })

  it('Not now answers false without asking the system', async () => {
    const p = fakePlugin('prompt-with-rationale', 'granted')
    const perm = usePermission(p)
    const asked = perm.ask()
    await flush()
    ;(perm.prompt.value.onDismiss as () => void)()
    expect(await asked).toBe(false)
    expect(p.request).not.toHaveBeenCalled()
  })

  it('explainFirst false: the first time goes straight to the system', async () => {
    const p = fakePlugin('prompt', 'denied')
    const perm = usePermission({ ...p, explainFirst: false })
    expect(await perm.ask()).toBe(false)
    expect(p.request).toHaveBeenCalledOnce()
    expect(perm.prompt.value.modelValue).toBe(false)
  })

  it('denied for good: the prompt offers the settings', async () => {
    const p = fakePlugin('denied', 'denied')
    const openSettings = vi.fn()
    const perm = usePermission({ ...p, openSettings })
    const asked = perm.ask()
    await flush()
    expect(perm.prompt.value).toMatchObject({ modelValue: true, denied: true, settings: true })
    ;(perm.prompt.value.onSettings as () => void)()
    expect(await asked).toBe(false)
    expect(openSettings).toHaveBeenCalledOnce()
    expect(usePermission(p).prompt.value.settings).toBe(false)
  })
})

describe('useKeyboard', () => {
  it('follows the keyboard, marks <html>, and stops with the last user', async () => {
    const a = effectScope()
    const b = effectScope()
    const k = a.run(() => useKeyboard())!
    b.run(() => useKeyboard())
    kb.listeners.keyboardWillShow!({ keyboardHeight: 300 })
    expect([k.visible.value, k.height.value]).toEqual([true, 300])
    expect(document.documentElement.classList.contains('m3-keyboard-open')).toBe(true)
    kb.listeners.keyboardWillHide!()
    expect(k.visible.value).toBe(false)
    a.stop()
    await flush()
    expect(kb.removed).toBe(0)
    kb.listeners.keyboardWillShow!({ keyboardHeight: 200 })
    b.stop()
    await flush()
    await nextTick()
    expect(kb.removed).toBe(2)
    expect(document.documentElement.classList.contains('m3-keyboard-open')).toBe(false)
  })

  it('hideKeyboard blurs the field and closes it', async () => {
    const input = document.body.appendChild(document.createElement('input'))
    input.focus()
    await hideKeyboard()
    expect(document.activeElement).not.toBe(input)
    expect(kb.hide).toHaveBeenCalled()
  })
})
