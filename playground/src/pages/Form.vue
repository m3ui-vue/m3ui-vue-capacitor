<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton, MCard, MDialog, MIconButton, MTextField } from '@m3ui-vue/m3ui-vue'
import { useKeyboard, hideKeyboard } from '@m3ui-vue/capacitor/keyboard'

const keyboard = useKeyboard()

const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const notes = ref('')
const city = ref('')
const zip = ref('')
const sheet = ref(false)
const sheetText = ref('')
const dialog = ref(false)
const dialogText = ref('')
const message = ref('')
const sent = ref<string[]>([])
function send() {
  if (!message.value.trim()) return
  sent.value.push(message.value.trim())
  message.value = ''
}
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto flex max-w-xl flex-col gap-4 p-4">
        <MCard variant="filled" class="flex flex-col gap-4 p-4">
          <p class="text-title-medium">A long form</p>
          <p class="text-body-medium text-on-surface-variant">
            Tap the fields low on the page: the keyboard shouldn't cover the one you're typing in.
          </p>
          <MTextField v-model="name" label="Name" autocomplete="name" />
          <MTextField v-model="email" label="Email" type="email" autocomplete="email" />
          <MTextField v-model="phone" label="Phone" type="tel" leading-icon="call" />
          <MTextField v-model="password" label="Password" type="password" variant="outlined" />
          <MTextField v-model="notes" label="Notes" multiline auto-grow :max-rows="6" />
          <MTextField v-model="city" label="City" variant="outlined" />
          <MTextField v-model="zip" label="ZIP" type="number" variant="outlined" />
        </MCard>

        <MCard variant="filled" class="flex flex-wrap gap-2 p-4">
          <MButton variant="tonal" @click="sheet = true">Field in a bottom sheet</MButton>
          <MButton variant="tonal" @click="dialog = true">Field in a dialog</MButton>
        </MCard>

        <MCard v-for="(m, i) in sent" :key="i" variant="outlined" class="self-end px-4 py-2">{{ m }}</MCard>
      </div>
    </div>

    <!-- A chat composer on the screen's bottom edge: it should ride on top of the keyboard -->
    <div class="flex items-center gap-2 border-t border-outline-variant bg-surface-container px-3 py-2">
      <MIconButton v-if="keyboard.visible.value" icon="keyboard_hide" :label="`Hide keyboard (${keyboard.height.value}px)`" @click="hideKeyboard" />
      <MTextField v-model="message" label="Message" class="flex-1" density="compact" @keydown.enter="send" />
      <MIconButton icon="send" label="Send" variant="filled" @click="send" />
    </div>

    <MBottomSheet v-model="sheet" title="Reply">
      <div class="p-4">
        <MTextField v-model="sheetText" label="Write something" multiline auto-grow />
      </div>
      <template #actions>
        <MButton @click="sheet = false">Done</MButton>
      </template>
    </MBottomSheet>

    <MDialog v-model="dialog" title="Rename">
      <MTextField v-model="dialogText" label="New name" />
      <template #actions>
        <MButton variant="text" @click="dialog = false">Cancel</MButton>
        <MButton variant="text" @click="dialog = false">Save</MButton>
      </template>
    </MDialog>
  </div>
</template>
