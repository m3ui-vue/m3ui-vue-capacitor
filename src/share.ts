/**
 * Sharing to other apps, from `@capacitor/share` (the system share sheet; `navigator.share` on the web): `useShare()`
 * and `MShareButton`. Where nothing can share (a desktop browser without it), the link is copied instead
 */
export { useShare, type ShareContent, type ShareOutcome } from './useShare'
export { default as MShareButton } from './MShareButton.vue'
