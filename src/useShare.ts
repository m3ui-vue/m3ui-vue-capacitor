import { ref, type Ref } from 'vue'
import { Share } from '@capacitor/share'

export interface ShareContent {
  title?: string
  text?: string
  url?: string
  /** Local file URLs (`file://`, from `@capacitor/filesystem`); native only */
  files?: string[]
  /** Android's share sheet title */
  dialogTitle?: string
}

/** 'shared', 'copied' (nothing could share: the link or text went to the clipboard), 'cancelled' or 'failed' */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed'

const canShare = ref(false)
let asked = false

export function useShare(): { canShare: Readonly<Ref<boolean>>; share: (content: ShareContent) => Promise<ShareOutcome> } {
  if (!asked && typeof window !== 'undefined') {
    asked = true
    Share.canShare().then((r) => (canShare.value = r.value), () => {})
  }

  async function share(content: ShareContent): Promise<ShareOutcome> {
    const can = await Share.canShare().then((r) => r.value, () => false)
    if (can) {
      try {
        await Share.share(content)
        return 'shared'
      } catch (e) {
        // Closing the sheet rejects too
        return /cancel|abort/i.test(String((e as Error)?.message ?? e)) ? 'cancelled' : 'failed'
      }
    }
    const copy = content.url ?? content.text
    if (!copy || !navigator.clipboard) return 'failed'
    try {
      await navigator.clipboard.writeText(copy)
      return 'copied'
    } catch {
      return 'failed'
    }
  }

  return { canShare, share }
}
