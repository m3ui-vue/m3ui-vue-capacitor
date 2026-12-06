import { getCurrentScope, onScopeDispose, readonly, ref, type Ref } from 'vue'
import { Network, type ConnectionStatus, type ConnectionType } from '@capacitor/network'
import type { PluginListenerHandle } from '@capacitor/core'

export interface NetworkState {
  /** Whether the device has a connection (true until the first answer, so nothing flashes "offline" at startup) */
  connected: Readonly<Ref<boolean>>
  /** 'wifi' | 'cellular' | 'none' | 'unknown' */
  connectionType: Readonly<Ref<ConnectionType>>
}

// One listener for the whole app, however many components ask
const connected = ref(true)
const connectionType = ref<ConnectionType>('unknown')
let users = 0
let handle: Promise<PluginListenerHandle> | null = null

function apply(status: ConnectionStatus) {
  connected.value = status.connected
  connectionType.value = status.connectionType
}

function start() {
  let changed = false
  handle = Network.addListener('networkStatusChange', (status) => {
    changed = true
    apply(status)
  })
  // The first answer is older than any change heard meanwhile
  Network.getStatus().then((status) => changed || apply(status), () => {})
}

function stop() {
  void handle?.then((h) => h.remove())
  handle = null
}

/** The device's connection, live. Inside a component (or any effect scope) it stops listening with the last one */
export function useNetwork(): NetworkState {
  if (typeof window !== 'undefined') {
    if (users++ === 0) start()
    if (getCurrentScope()) onScopeDispose(() => --users === 0 && stop())
  }
  return { connected: readonly(connected), connectionType: readonly(connectionType) }
}
