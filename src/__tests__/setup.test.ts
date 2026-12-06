import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { MDialog, MSideSheet } from '@m3ui-vue/m3ui-vue'

// A fake native shell: the back button listener is kept so the test can press it
const native = vi.hoisted(() => ({
  isNative: true,
  backListeners: [] as ((e: { canGoBack: boolean }) => void)[],
  setStyle: vi.fn(() => Promise.resolve()),
  minimizeApp: vi.fn(() => Promise.resolve()),
  exitApp: vi.fn(() => Promise.resolve()),
  impact: vi.fn(() => Promise.resolve()),
  notification: vi.fn(() => Promise.resolve()),
  selectionChanged: vi.fn(() => Promise.resolve()),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => native.isNative, getPlatform: () => 'android' },
  SystemBars: { setStyle: native.setStyle },
  SystemBarsStyle: { Dark: 'DARK', Light: 'LIGHT', Default: 'DEFAULT' },
}))
vi.mock('@capacitor/app', () => ({
  App: {
    addListener: (_name: string, fn: (e: { canGoBack: boolean }) => void) => {
      native.backListeners.push(fn)
      return Promise.resolve({ remove: () => native.backListeners.splice(native.backListeners.indexOf(fn), 1) })
    },
    minimizeApp: native.minimizeApp,
    exitApp: native.exitApp,
  },
}))
vi.mock('@capacitor/haptics', () => ({
  Haptics: { impact: native.impact, notification: native.notification, selectionChanged: native.selectionChanged },
  ImpactStyle: { Heavy: 'HEAVY', Medium: 'MEDIUM', Light: 'LIGHT' },
  NotificationType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' },
}))

const { setupM3Capacitor } = await import('../index')
const { installNativeHaptics } = await import('../haptics')
const { haptic } = await import('@m3ui-vue/m3ui-vue')

const back = (canGoBack = false) => native.backListeners.forEach((fn) => fn({ canGoBack }))
let stop: () => void = () => {}

beforeEach(() => {
  native.isNative = true
  vi.clearAllMocks()
})
afterEach(() => {
  stop()
  document.documentElement.className = ''
  document.body.innerHTML = ''
})

describe('setupM3Capacitor', () => {
  it('does nothing in a browser', () => {
    native.isNative = false
    stop = setupM3Capacitor()
    expect(native.backListeners).toHaveLength(0)
    expect(document.documentElement.classList.contains('m3-native')).toBe(false)
    expect(native.setStyle).not.toHaveBeenCalled()
  })

  it('marks <html> and takes the class off again', () => {
    stop = setupM3Capacitor()
    expect(document.documentElement.classList.contains('m3-native')).toBe(true)
    expect(document.documentElement.classList.contains('m3-android')).toBe(true)
    stop()
    expect(document.documentElement.classList.contains('m3-native')).toBe(false)
  })

  it('back closes the top surface, then the one under it, then goes back, then minimizes', async () => {
    stop = setupM3Capacitor()
    const historyBack = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const dialog = mount(MDialog, { props: { modelValue: true, title: 'D' }, attachTo: document.body })
    const sheet = mount(MSideSheet, { props: { modelValue: true, title: 'S' }, attachTo: document.body })
    await nextTick()

    back(true)
    expect(sheet.emitted('update:modelValue')?.[0]).toEqual([false])
    expect(dialog.emitted('update:modelValue')).toBeUndefined()
    await sheet.setProps({ modelValue: false })

    back(true)
    expect(dialog.emitted('update:modelValue')?.[0]).toEqual([false])
    await dialog.setProps({ modelValue: false })

    back(true)
    expect(historyBack).toHaveBeenCalledOnce()
    expect(native.minimizeApp).not.toHaveBeenCalled()

    back(false)
    expect(native.minimizeApp).toHaveBeenCalledOnce()
    sheet.unmount()
    dialog.unmount()
    historyBack.mockRestore()
  })

  it("onRootBack: 'exit' or your own", () => {
    stop = setupM3Capacitor({ onRootBack: 'exit' })
    back()
    expect(native.exitApp).toHaveBeenCalledOnce()
    stop()
    const own = vi.fn()
    stop = setupM3Capacitor({ onRootBack: own })
    back()
    expect(own).toHaveBeenCalledOnce()
    expect(native.minimizeApp).not.toHaveBeenCalled()
  })

  it('backButton false leaves the button alone; stop() removes the listener', () => {
    stop = setupM3Capacitor({ backButton: false })
    expect(native.backListeners).toHaveLength(0)
    stop()
    stop = setupM3Capacitor()
    expect(native.backListeners).toHaveLength(1)
    stop()
    return Promise.resolve().then(() => expect(native.backListeners).toHaveLength(0))
  })

  it('the system bars follow .dark', async () => {
    stop = setupM3Capacitor()
    expect(native.setStyle).toHaveBeenLastCalledWith({ style: 'LIGHT' })
    document.documentElement.classList.add('dark')
    await new Promise((r) => setTimeout(r))
    expect(native.setStyle).toHaveBeenLastCalledWith({ style: 'DARK' })
    // Another class changing doesn't call it again
    document.documentElement.classList.add('theme-transitioning')
    await new Promise((r) => setTimeout(r))
    expect(native.setStyle).toHaveBeenCalledTimes(2)
  })
})

describe('installNativeHaptics', () => {
  it("plays the components' haptics through @capacitor/haptics, and puts the default back", () => {
    const restore = installNativeHaptics()
    haptic('longPress')
    haptic('reject')
    haptic('segmentTick')
    expect(native.impact).toHaveBeenCalledWith({ style: 'MEDIUM' })
    expect(native.notification).toHaveBeenCalledWith({ type: 'ERROR' })
    expect(native.selectionChanged).toHaveBeenCalledOnce()
    restore()
    haptic('longPress')
    expect(native.impact).toHaveBeenCalledOnce()
  })
})
