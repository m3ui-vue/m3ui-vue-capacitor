import { resolve } from 'node:path'
import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// One entry per Capacitor plugin: an app imports only the ones it installed, and a missing optional plugin never
// breaks its build. ESM only (Capacitor apps are bundled)
export default defineConfig({
  plugins: [
    vue(),
    { name: 'copy-styles', closeBundle: () => copyFileSync(resolve(import.meta.dirname, 'src/styles.css'), resolve(import.meta.dirname, 'dist/styles.css')) },
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        haptics: resolve(import.meta.dirname, 'src/haptics.ts'),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: ['vue', /^@capacitor\//, /^@m3ui-vue\/m3ui-vue/],
    },
    sourcemap: true,
  },
})
