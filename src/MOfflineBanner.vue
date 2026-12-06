<script setup lang="ts">
/**
 * A strip that says the device is offline, and briefly that it's back, as Google's apps do. It sits where you put
 * it (in the flow, typically above a bottom navigation bar or under the top app bar) and folds away to nothing while
 * connected. Live for screen readers.
 *
 * @slot default Replaces the text. Scope: `{ connected }`
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { MIcon, useLocale } from '@m3ui-vue/m3ui-vue'
import { useNetwork } from './useNetwork'

const props = withDefaults(
  defineProps<{
    /** How long "back online" stays, in ms; 0 skips it */
    onlineDuration?: number
    /** Replaces the locale's "You're offline" */
    offlineText?: string
    /** Replaces the locale's "Back online" */
    onlineText?: string
    /** Overrides the device's state, for a demo or your own check (a server that doesn't answer) */
    connected?: boolean
  }>(),
  { onlineDuration: 2000, offlineText: undefined, onlineText: undefined, connected: undefined },
)

const locale = useLocale()
const network = useNetwork()
const isConnected = computed(() => props.connected ?? network.connected.value)

// 'offline' while it's gone, 'online' for onlineDuration once it's back, then nothing
const shown = ref<'offline' | 'online' | null>(isConnected.value ? null : 'offline')
let timer: ReturnType<typeof setTimeout> | undefined
watch(isConnected, (now) => {
  clearTimeout(timer)
  if (!now) shown.value = 'offline'
  else if (shown.value && props.onlineDuration > 0) {
    shown.value = 'online'
    timer = setTimeout(() => (shown.value = null), props.onlineDuration)
  } else shown.value = null
})
onBeforeUnmount(() => clearTimeout(timer))

// The text stays while the strip folds away, so it doesn't go blank mid-animation
const last = ref<'offline' | 'online'>('offline')
watch(shown, (v) => v && (last.value = v))
</script>

<template>
  <div class="m3-offline-banner" :class="{ 'm3-offline-banner--shown': shown }" role="status" aria-live="polite">
    <div class="m3-offline-banner-clip">
      <div class="m3-offline-banner-strip" :class="last === 'offline' ? 'm3-offline-banner--offline' : 'm3-offline-banner--online'">
        <MIcon :name="last === 'offline' ? 'cloud_off' : 'cloud_done'" :size="18" />
        <span v-if="shown">
          <slot :connected="last === 'online'">{{ last === 'offline' ? offlineText ?? locale.offline : onlineText ?? locale.backOnline }}</slot>
        </span>
      </div>
    </div>
  </div>
</template>

<style>
/* Plain CSS on the M3 tokens: the app's Tailwind doesn't scan this package. Folds by its rows, so the strip's own
   height (one line, or two on a narrow screen) needs no measuring */
@layer base {
  .m3-offline-banner {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 400ms cubic-bezier(0.2, 0, 0, 1);
  }
  .m3-offline-banner--shown {
    grid-template-rows: 1fr;
  }
  .m3-offline-banner-clip {
    min-height: 0;
    overflow: hidden;
  }
  .m3-offline-banner-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 32px;
    padding: 6px 16px;
    font-size: var(--text-label-large, 0.875rem);
    line-height: var(--text-label-large--line-height, 1.25rem);
    font-weight: 500;
    transition: background-color 300ms, color 300ms;
  }
  .m3-offline-banner--offline {
    background: var(--color-inverse-surface);
    color: var(--color-inverse-on-surface);
  }
  .m3-offline-banner--online {
    background: var(--color-success-container);
    color: var(--color-on-success-container);
  }
  @media (prefers-reduced-motion: reduce) {
    .m3-offline-banner,
    .m3-offline-banner-strip {
      transition: none;
    }
  }
}
</style>
