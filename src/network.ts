/**
 * The device's connection, from `@capacitor/network` (which falls back to the browser's online/offline events on
 * the web): `useNetwork()`, and `MOfflineBanner`, the strip apps show while it's gone
 */
export { useNetwork, type NetworkState } from './useNetwork'
export { default as MOfflineBanner } from './MOfflineBanner.vue'
