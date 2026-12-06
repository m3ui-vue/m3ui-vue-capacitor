/**
 * m3ui-vue in a Capacitor app: Android's back button goes through the open surfaces first (a menu, then the dialog
 * under it, then the page history, then the app goes to the background), and the system bars' icons follow the
 * light/dark theme. Haptics are their own entry, `@m3ui-vue/capacitor/haptics`, so an app without
 * `@capacitor/haptics` still builds.
 */
import type { App as VueApp } from 'vue'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'
import { dismissTopSurface } from '@m3ui-vue/m3ui-vue'

export interface M3CapacitorOptions {
  /** Handle Android's back button (default true): the open surface on top, then history, then `onRootBack` */
  backButton?: boolean
  /**
   * What back does with nothing open and no history left. `'minimize'` (default) sends the app to the background
   * as Android's own apps do since Android 12, keeping its state; `'exit'` closes it; or your own function
   */
  onRootBack?: 'minimize' | 'exit' | (() => void)
  /** Keep the status and navigation bars' icons readable over the theme: light on `.dark`, dark otherwise (default true) */
  systemBars?: boolean
}

/** Whether the page runs inside a native Capacitor app (not a browser) */
export const isNative = () => Capacitor.isNativePlatform()

/** The back button's walk, on its own so an app's own handler can reuse it: true when something was closed or went back */
export function goBack(canGoBack: boolean, onRootBack: M3CapacitorOptions['onRootBack'] = 'minimize'): boolean {
  if (dismissTopSurface()) return true
  if (canGoBack) {
    window.history.back()
    return true
  }
  if (onRootBack === 'exit') void App.exitApp()
  else if (onRootBack === 'minimize') void App.minimizeApp()
  else onRootBack()
  return false
}

function followTheme(): () => void {
  const root = document.documentElement
  let dark: boolean | null = null
  const apply = () => {
    const now = root.classList.contains('dark')
    if (now === dark) return
    dark = now
    // DARK is the bars' style for a dark background: light icons
    SystemBars.setStyle({ style: now ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
  }
  apply()
  const observer = new MutationObserver(apply)
  observer.observe(root, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

// Without viewport-fit=cover the page stops at the system bars, and the strips under them are the native theme's
// window background: a fixed color that ignores the app's theme (dark icons on dark gray in a light app). Only a
// warning, in development: an app may want it, and set that color in its Android theme
function warnWithoutCover() {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return
  const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]')
  if (meta?.content.includes('viewport-fit=cover')) return
  console.warn(
    '[@m3ui-vue/capacitor] The viewport meta tag has no viewport-fit=cover, so the system bars take their own space ' +
      "and Android paints them with the native theme's background, not the app's. Add it to run edge to edge; the " +
      'components keep clear of the bars by themselves. See https://m3ui.dev/integrations/capacitor',
  )
}

/**
 * Wires the app to Capacitor. Call it once at startup (or `app.use(createM3Capacitor())`); it does nothing in a
 * browser, so the same build runs on the web. Returns a function that undoes it
 */
export function setupM3Capacitor(options: M3CapacitorOptions = {}): () => void {
  if (typeof document === 'undefined' || !Capacitor.isNativePlatform()) return () => {}
  const { backButton = true, onRootBack = 'minimize', systemBars = true } = options
  const cleanups: (() => void)[] = []

  const root = document.documentElement
  const platform = Capacitor.getPlatform()
  root.classList.add('m3-native', `m3-${platform}`)
  cleanups.push(() => root.classList.remove('m3-native', `m3-${platform}`))

  if (systemBars) cleanups.push(followTheme())
  warnWithoutCover()

  if (backButton) {
    // A listener of ours replaces Capacitor's default (history back, else exit)
    const handle = App.addListener('backButton', ({ canGoBack }) => goBack(canGoBack, onRootBack))
    cleanups.push(() => void handle.then((h) => h.remove()))
  }

  return () => cleanups.splice(0).forEach((fn) => fn())
}

/** `setupM3Capacitor` as a Vue plugin: `app.use(createM3Capacitor())`, undone when the app unmounts */
export function createM3Capacitor(options: M3CapacitorOptions = {}) {
  return {
    install(app: VueApp) {
      const stop = setupM3Capacitor(options)
      app.onUnmount(stop)
    },
  }
}

export { usePermission, type Permission, type PermissionOptions } from './usePermission'
