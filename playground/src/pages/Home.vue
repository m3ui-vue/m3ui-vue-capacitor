<script setup lang="ts">
import { ref } from 'vue'
import {
  MBottomSheet, MButton, MSwitch, MCard, MDatePicker, MDialog, MFabMenu, MPermissionPrompt, MSelect, MSideSheet, haptic,
  type HapticType,
} from '@m3ui-vue/m3ui-vue'
import { Camera } from '@capacitor/camera'
import type { PermissionState } from '@capacitor/core'
import { usePermission } from '@m3ui-vue/capacitor'

const dialog = ref(false)
// viewport-fit=cover: the page runs under the system bars and the components pad themselves (edge to edge). Off:
// Capacitor pads the WebView and Android draws the bars' strips itself
const edge = ref(localStorage.getItem('pg-edge') !== 'off')
function setEdge(on: boolean) {
  localStorage.setItem('pg-edge', on ? 'on' : 'off')
  location.reload()
}
const sheet = ref(false)
const side = ref(false)
const fruit = ref('apple')
const date = ref('')
const fruits = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
]
// 'limited' (iOS photos) doesn't apply to the camera
const cam = (p: { camera: string }) => p.camera as PermissionState
const camera = usePermission({
  check: () => Camera.checkPermissions().then(cam),
  request: () => Camera.requestPermissions({ permissions: ['camera'] }).then(cam),
})
const cameraResult = ref('')
async function useCamera() {
  cameraResult.value = (await camera.ask()) ? 'granted' : `not granted (${camera.state.value})`
}
const kinds: HapticType[] = ['longPress', 'keyboardTap', 'reject', 'confirm', 'segmentTick', 'toggleOn', 'toggleOff']
</script>

<template>
  <div class="mx-auto flex max-w-xl flex-col gap-4 p-4 pb-28">
    <MCard variant="filled" class="p-4">
      <p class="mb-3 text-title-medium">Back button</p>
      <p class="mb-3 text-body-medium text-on-surface-variant">
        Open things, then press back: the top one closes first. With nothing open it goes back in history, and on the
        first page the app goes to the background.
      </p>
      <div class="flex flex-wrap gap-2">
        <MButton variant="tonal" @click="dialog = true">Dialog</MButton>
        <MButton variant="tonal" @click="sheet = true">Bottom sheet</MButton>
        <MButton variant="tonal" @click="side = true">Side sheet</MButton>
        <MButton variant="outlined" to="/detail/a">Go to a page</MButton>
      </div>
    </MCard>

    <MCard variant="filled" class="flex items-center gap-4 p-4">
      <div class="flex-1">
        <p class="text-title-medium">Edge to edge</p>
        <p class="text-body-medium text-on-surface-variant">viewport-fit=cover; off, the system bars take their own space</p>
      </div>
      <MSwitch :model-value="edge" @update:model-value="setEdge" />
    </MCard>

    <MCard variant="filled" class="flex flex-col gap-4 p-4">
      <p class="text-title-medium">Dropdowns</p>
      <MSelect v-model="fruit" label="Fruit" :options="fruits" />
      <MDatePicker v-model="date" label="Date" />
    </MCard>

    <MCard variant="filled" class="p-4">
      <p class="mb-1 text-title-medium">Permission</p>
      <p class="mb-3 text-body-medium text-on-surface-variant">Explained first, then Android's prompt; after two no's, the denied text.</p>
      <div class="flex items-center gap-3">
        <MButton variant="tonal" icon="photo_camera" @click="useCamera">Use the camera</MButton>
        <span class="text-body-medium">{{ cameraResult }}</span>
      </div>
    </MCard>

    <MPermissionPrompt
      v-bind="camera.prompt.value"
      icon="photo_camera"
      title="Use the camera?"
      text="The playground uses it to scan a QR code. Nothing leaves the phone."
      denied-text="Camera access is off for this app. Turn it on in the app's settings, under Permissions."
    />

    <MCard variant="filled" class="p-4">
      <p class="mb-3 text-title-medium">Haptics</p>
      <div class="flex flex-wrap gap-2">
        <MButton v-for="kind in kinds" :key="kind" variant="text" @click="haptic(kind)">{{ kind }}</MButton>
      </div>
    </MCard>

    <MDialog v-model="dialog" title="A dialog">
      <p class="mb-4">A select and a date picker inside: back closes their list first, then the dialog.</p>
      <div class="flex flex-col gap-4">
        <MSelect v-model="fruit" label="Fruit" :options="fruits" />
        <MDatePicker v-model="date" label="Date" />
      </div>
      <template #actions>
        <MButton variant="text" @click="dialog = false">Close</MButton>
      </template>
    </MDialog>

    <MBottomSheet v-model="sheet" title="Bottom sheet">
      <p class="p-4">Back closes it. Its bottom keeps clear of the gesture bar.</p>
    </MBottomSheet>

    <MSideSheet v-model="side" title="Side sheet">
      <p class="p-4">Back closes it.</p>
    </MSideSheet>

    <div class="fixed bottom-[calc(1rem+var(--m3-safe-bottom))] end-[calc(1rem+var(--m3-safe-end))]">
      <MFabMenu icon="add" align="end" :items="[{ icon: 'edit', label: 'Write' }, { icon: 'photo_camera', label: 'Photo' }]" />
    </div>
  </div>
</template>
