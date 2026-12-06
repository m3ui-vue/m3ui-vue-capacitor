import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// The playground runs the package from ../src, so a change shows without building it
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: [
      { find: '@m3ui-vue/capacitor/network', replacement: resolve(import.meta.dirname, '../src/network.ts') },
      { find: '@m3ui-vue/capacitor/share', replacement: resolve(import.meta.dirname, '../src/share.ts') },
      { find: '@m3ui-vue/capacitor/keyboard', replacement: resolve(import.meta.dirname, '../src/keyboard.ts') },
      { find: '@m3ui-vue/capacitor/splash', replacement: resolve(import.meta.dirname, '../src/splash.ts') },
      { find: '@m3ui-vue/capacitor/haptics', replacement: resolve(import.meta.dirname, '../src/haptics.ts') },
      { find: '@m3ui-vue/capacitor/styles', replacement: resolve(import.meta.dirname, '../src/styles.css') },
      { find: /^@m3ui-vue\/capacitor$/, replacement: resolve(import.meta.dirname, '../src/index.ts') },
    ],
  },
})
