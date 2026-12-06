<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { MNavigationDrawer, MTopAppBar, MIconButton, useTheme } from '@m3ui-vue/m3ui-vue'

const drawer = ref(false)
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
        <MIconButton :icon="themeIcon[theme]" label="Theme" @click="cycle" />
      </template>
    </MTopAppBar>
    <main class="min-h-0 flex-1 overflow-y-auto ps-(--m3-safe-start) pe-(--m3-safe-end) pb-(--m3-safe-bottom)" :class="$route.path === '/form' && 'overflow-hidden'">
      <RouterView />
    </main>
    <MNavigationDrawer
      v-model="drawer"
      modal
      title="Playground"
      :sections="sections"
      :selected="$route.path === '/' ? 'home' : $route.path === '/form' ? 'form' : String($route.params.id)"
      @select="drawer = false"
    />
  </div>
</template>
