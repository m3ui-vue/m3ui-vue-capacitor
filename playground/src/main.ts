import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { createM3Capacitor } from '@m3ui-vue/capacitor'
import { installNativeHaptics } from '@m3ui-vue/capacitor/haptics'
import { Capacitor } from '@capacitor/core'
import App from './App.vue'
import Home from './pages/Home.vue'
import Detail from './pages/Detail.vue'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/detail/:id', component: Detail },
  ],
})

if (Capacitor.isNativePlatform()) installNativeHaptics()
createApp(App).use(router).use(createM3UI()).use(createM3Capacitor()).mount('#app')
