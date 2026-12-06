/**
 * Handing the native splash over to m3ui-vue's `MSplash`: the system shows its own splash while the WebView starts;
 * `MSplash`, with the same color and logo, takes over once the page is up, and stays while the app loads its data.
 * Set `launchAutoHide: false` in capacitor.config so the native one waits for this
 */
import { SplashScreen } from '@capacitor/splash-screen'

/**
 * Hides the native splash at once (no fade of its own: `MSplash` is already painted under it, so there's nothing to
 * fade to). Bind it to `MSplash`'s `@shown`, or call it when your own first screen is up
 */
export function hideNativeSplash(): Promise<void> {
  return SplashScreen.hide({ fadeOutDuration: 0 }).catch(() => {})
}
