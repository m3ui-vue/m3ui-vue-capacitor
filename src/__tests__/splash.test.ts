import { it, expect, vi } from 'vitest'

const hide = vi.hoisted(() => vi.fn((_o?: unknown) => Promise.resolve()))
vi.mock('@capacitor/splash-screen', () => ({ SplashScreen: { hide } }))
const { hideNativeSplash } = await import('../splash')

it('hides the native splash at once, and never throws without the plugin', async () => {
  await hideNativeSplash()
  expect(hide).toHaveBeenCalledWith({ fadeOutDuration: 0 })
  hide.mockRejectedValueOnce(new Error('not implemented'))
  await expect(hideNativeSplash()).resolves.toBeUndefined()
})
