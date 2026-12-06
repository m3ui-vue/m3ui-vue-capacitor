/**
 * The components' haptic feedback (`haptic()` in m3ui-vue) played by `@capacitor/haptics`: real haptics on iOS,
 * which has no `navigator.vibrate`, and the system's effects on Android
 */
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { setHapticHandler, type HapticHandler, type HapticType } from '@m3ui-vue/m3ui-vue'

const play: Record<HapticType, () => Promise<void>> = {
  longPress: () => Haptics.impact({ style: ImpactStyle.Medium }),
  keyboardTap: () => Haptics.impact({ style: ImpactStyle.Light }),
  reject: () => Haptics.notification({ type: NotificationType.Error }),
  confirm: () => Haptics.notification({ type: NotificationType.Success }),
  segmentTick: () => Haptics.selectionChanged(),
  toggleOn: () => Haptics.impact({ style: ImpactStyle.Medium }),
  toggleOff: () => Haptics.impact({ style: ImpactStyle.Light }),
}

/** The handler itself, to wrap in your own (`setHapticHandler((t) => muted || capacitorHaptics(t))`) */
export const capacitorHaptics: HapticHandler = (type) => {
  play[type]().catch(() => {})
}

/** Plays every component's haptic feedback through `@capacitor/haptics`. Returns a function that puts the default back */
export function installNativeHaptics(): () => void {
  setHapticHandler(capacitorHaptics)
  return () => setHapticHandler(null)
}
