<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { MNavigationDrawer, MSnackbar, MSplash, MTopAppBar, MIconButton, useTheme } from '@m3ui-vue/m3ui-vue'
import { MOfflineBanner } from '@m3ui-vue/capacitor/network'
import { MShareButton } from '@m3ui-vue/capacitor/share'
import { hideNativeSplash } from '@m3ui-vue/capacitor/splash'

const drawer = ref(false)
// A start that loads something: MSplash takes over from the native splash and stays until it's done
const booting = ref(true)
setTimeout(() => (booting.value = false), 1500)
const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = { light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' }

const sections = [
  {
    items: [
      { value: 'home', label: 'Home', icon: 'home', click: () => router.push('/') },
      { value: 'a', label: 'Detail A', icon: 'description', click: () => router.push('/detail/a') },
      { value: 'b', label: 'Detail B', icon: 'article', click: () => router.push('/detail/b') },
      { value: 'form', label: 'Form & keyboard', icon: 'keyboard', click: () => router.push('/form') },
    ],
  },
]
</script>

<template>
  <div class="flex h-full flex-col bg-surface text-on-surface">
    <MTopAppBar title="M3 Capacitor" navigation-icon="menu" @navigation="drawer = true">
      <template #actions>
        <MShareButton title="m3ui-vue" text="Material 3 for Vue, in a Capacitor app" url="https://m3ui.dev" />
        <MIconButton :icon="themeIcon[theme]" label="Theme" @click="cycle" />
      </template>
    </MTopAppBar>
    <MOfflineBanner />
    <main class="min-h-0 flex-1 overflow-y-auto ps-(--m3-safe-start) pe-(--m3-safe-end) pb-(--m3-safe-bottom)" :class="$route.path === '/form' && 'overflow-hidden'">
      <RouterView />
    </main>
    <MNavigationDrawer
      v-model="drawer"
      modal
      header-bleed
      :sections="sections"
      :selected="$route.path === '/' ? 'home' : $route.path === '/form' ? 'form' : String($route.params.id)"
      @select="drawer = false"
    >
      <!-- A cover under the status bar (header-bleed): it grows by insetTop so its text stays clear of the bar -->
      <template #header="{ insetTop }">
        <div class="relative bg-linear-to-br from-primary via-tertiary to-secondary" :style="{ height: `calc(8rem + ${insetTop})` }">
          <div class="absolute bottom-0 start-0 p-4 text-white">
            <p class="text-title-large">Playground</p>
            <p class="text-body-small opacity-80">@m3ui-vue/capacitor</p>
          </div>
        </div>
      </template>
    </MNavigationDrawer>
    <MSnackbar />
    <MSplash v-model="booting" icon="deployed_code" title="M3 Capacitor" :loading-delay="600" @shown="hideNativeSplash" />
  </div>
</template>
