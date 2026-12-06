<script setup lang="ts">
/**
 * An icon button that opens the system share sheet with `title`/`text`/`url` (and `files` natively). Where nothing
 * can share, it copies the link (or the text) and says so in a toast. Every other attribute goes to the MIconButton
 * (`variant`, `size`, `color`…).
 *
 * @slot default A trigger of your own instead of the icon button. Scope: `{ share }`
 * @event shared The sheet was used: `ShareOutcome` ('shared', 'copied', 'cancelled', 'failed')
 */
import { MIconButton, useLocale, useToast } from '@m3ui-vue/m3ui-vue'
import { useShare, type ShareOutcome } from './useShare'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    title?: string
    text?: string
    url?: string
    /** Local file URLs; native only */
    files?: string[]
    /** Android's share sheet title */
    dialogTitle?: string
    /** Material Symbol for the button */
    icon?: string
    /** Accessible label (the locale's "Share" by default) */
    label?: string
    /** No "copied" toast after the clipboard fallback (show your own from the event) */
    silent?: boolean
  }>(),
  { icon: 'share' },
)

const emit = defineEmits<{ shared: [ShareOutcome] }>()
const locale = useLocale()
const toast = useToast()
const { share: shareContent } = useShare()

async function share() {
  const outcome = await shareContent({
    title: props.title,
    text: props.text,
    url: props.url,
    files: props.files,
    dialogTitle: props.dialogTitle,
  })
  if (outcome === 'copied' && !props.silent) toast.show(locale.copied)
  emit('shared', outcome)
}
</script>

<template>
  <slot :share="share">
    <MIconButton v-bind="$attrs" :icon="icon" :label="label ?? locale.share" @click="share" />
  </slot>
</template>
