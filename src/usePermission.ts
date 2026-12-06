import { computed, readonly, ref, type Ref } from 'vue'
import type { PermissionState } from '@capacitor/core'

export interface PermissionOptions {
  /** The plugin's own check, reduced to one permission: `() => Camera.checkPermissions().then((p) => p.camera)` */
  check: () => Promise<PermissionState>
  /** The plugin's request, likewise: `() => Camera.requestPermissions({ permissions: ['camera'] }).then((p) => p.camera)` */
  request: () => Promise<PermissionState>
  /**
   * Explain before the very first system prompt too (default true). False shows the explanation only once the
   * user has said no before (Android's "should show rationale")
   */
  explainFirst?: boolean
  /** Opens the app's settings page (a settings plugin of your choice); without it a denied prompt only closes */
  openSettings?: () => unknown
}

export interface Permission {
  /** The last state heard: 'prompt', 'prompt-with-rationale', 'granted' or 'denied' (null until checked) */
  state: Readonly<Ref<PermissionState | null>>
  /** Ask for it when it's needed: true once granted. Shows the explanation first when the user should see one */
  ask: () => Promise<boolean>
  /** Re-reads the state (after the user comes back from the settings, say) */
  check: () => Promise<PermissionState>
  /** Bind it to the explanation: `<MPermissionPrompt v-bind="camera.prompt" title="…" text="…" />` */
  prompt: Readonly<Ref<Record<string, unknown>>>
}

/**
 * A runtime permission asked the way Android recommends: only when the feature needs it, with an explanation
 * (m3ui-vue's MPermissionPrompt) before the system's prompt, and a way to the settings once it's denied for good
 * (the system won't ask again then; on iOS that's after the first no)
 */
export function usePermission(options: PermissionOptions): Permission {
  const { explainFirst = true } = options
  const state = ref<PermissionState | null>(null)
  const open = ref(false)
  let answer: ((ok: boolean) => void) | null = null

  async function check() {
    state.value = await options.check()
    return state.value
  }

  function settle(ok: boolean) {
    const fn = answer
    answer = null
    fn?.(ok)
  }

  async function request() {
    try {
      state.value = await options.request()
    } catch {
      state.value = 'denied'
    }
    settle(state.value === 'granted')
  }

  async function ask(): Promise<boolean> {
    const now = await check().catch(() => 'prompt' as PermissionState)
    if (now === 'granted') return true
    // A second ask while one is pending gets the same answer
    const pending = new Promise<boolean>((resolve) => {
      const prev = answer
      answer = (ok) => (prev?.(ok), resolve(ok))
    })
    if (now === 'prompt' && !explainFirst) void request()
    else open.value = true
    return pending
  }

  const prompt = computed(() => ({
    modelValue: open.value,
    denied: state.value === 'denied',
    settings: !!options.openSettings,
    'onUpdate:modelValue': (v: boolean) => (open.value = v),
    onAllow: () => void request(),
    onDismiss: () => settle(false),
    onSettings: () => {
      options.openSettings?.()
      settle(false)
    },
  }))

  return { state: readonly(state), ask, check, prompt }
}
