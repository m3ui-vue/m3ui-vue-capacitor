import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

const fake = vi.hoisted(() => ({
  status: { connected: true, connectionType: 'wifi' as string },
  listeners: [] as ((s: { connected: boolean; connectionType: string }) => void)[],
  removed: 0,
  canShare: true,
  share: vi.fn((_o: unknown) => Promise.resolve({})),
}))

vi.mock('@capacitor/network', () => ({
  Network: {
    getStatus: () => Promise.resolve({ ...fake.status }),
    addListener: (_n: string, fn: (s: { connected: boolean; connectionType: string }) => void) => {
      fake.listeners.push(fn)
      return Promise.resolve({ remove: () => { fake.removed++; fake.listeners.splice(fake.listeners.indexOf(fn), 1) } })
    },
  },
}))
vi.mock('@capacitor/share', () => ({
  Share: { canShare: () => Promise.resolve({ value: fake.canShare }), share: fake.share },
}))

const { useNetwork, MOfflineBanner } = await import('../network')
const { useShare, MShareButton } = await import('../share')
const { useToast } = await import('@m3ui-vue/m3ui-vue')

const change = (connected: boolean) => fake.listeners.forEach((fn) => fn({ connected, connectionType: connected ? 'wifi' : 'none' }))
const flush = () => new Promise((r) => setTimeout(r))

beforeEach(() => {
  fake.removed = 0
  fake.canShare = true
  fake.share.mockClear()
})
afterEach(() => {
  vi.useRealTimers()
  useToast().toasts.value.splice(0)
})

describe('useNetwork', () => {
  it('follows the device, with one listener shared by every component, removed with the last', async () => {
    const a = mount({ setup: () => useNetwork(), template: '<i/>' })
    const b = mount({ setup: () => useNetwork(), template: '<i/>' })
    expect(fake.listeners).toHaveLength(1)
    await flush()
    expect(a.vm.connectionType).toBe('wifi')
    change(false)
    expect(b.vm.connected).toBe(false)
    expect(b.vm.connectionType).toBe('none')
    change(true)
    a.unmount()
    expect(fake.removed).toBe(0)
    b.unmount()
    await flush()
    expect(fake.removed).toBe(1)
  })
})

describe('MOfflineBanner', () => {
  it('shows while offline, says "back online" for onlineDuration, then folds away', async () => {
    vi.useFakeTimers()
    const w = mount(MOfflineBanner)
    const root = () => w.find('.m3-offline-banner')
    expect(root().classes()).not.toContain('m3-offline-banner--shown')
    change(false)
    await nextTick()
    expect(root().classes()).toContain('m3-offline-banner--shown')
    expect(w.text()).toContain("You're offline")
    change(true)
    await nextTick()
    expect(w.text()).toContain('Back online')
    vi.advanceTimersByTime(2000)
    await nextTick()
    expect(root().classes()).not.toContain('m3-offline-banner--shown')
    w.unmount()
  })

  it('takes the state from connected, and its texts from props', async () => {
    const w = mount(MOfflineBanner, { props: { connected: false, offlineText: 'Server unreachable' } })
    expect(w.find('.m3-offline-banner--shown').exists()).toBe(true)
    expect(w.text()).toContain('Server unreachable')
    await w.setProps({ connected: true, onlineDuration: 0 })
    expect(w.find('.m3-offline-banner--shown').exists()).toBe(false)
    w.unmount()
  })
})

describe('useShare / MShareButton', () => {
  it('opens the share sheet', async () => {
    const w = mount(MShareButton, { props: { title: 'T', url: 'https://m3ui.dev' } })
    expect(w.find('button').attributes('aria-label')).toBe('Share')
    await w.find('button').trigger('click')
    await flush()
    expect(fake.share).toHaveBeenCalledWith(expect.objectContaining({ title: 'T', url: 'https://m3ui.dev' }))
    expect(w.emitted('shared')).toEqual([['shared']])
  })

  it('a closed sheet is cancelled, not an error', async () => {
    fake.share.mockRejectedValueOnce(new Error('Share canceled'))
    expect(await useShare().share({ url: 'x' })).toBe('cancelled')
  })

  it('copies the link where nothing can share, and says so', async () => {
    fake.canShare = false
    const writeText = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const w = mount(MShareButton, { props: { url: 'https://m3ui.dev' } })
    await w.find('button').trigger('click')
    await flush()
    expect(fake.share).not.toHaveBeenCalled()
    expect(writeText).toHaveBeenCalledWith('https://m3ui.dev')
    expect(w.emitted('shared')).toEqual([['copied']])
    expect(useToast().toasts.value.at(-1)?.message).toBe('Copied')
  })
})
