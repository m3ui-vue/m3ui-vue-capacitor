import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// One entry per Capacitor plugin: an app imports only the ones it installed, and a missing optional plugin never
// breaks its build. ESM only (Capacitor apps are bundled)
export default defineConfig({
  plugins: [
    vue(),
    {
      // dist/styles.css = the app-feel rules (src/styles.css) + the components' own CSS, which vite emits there
      name: 'styles',
      closeBundle() {
        const out = resolve(import.meta.dirname, 'dist/styles.css')
        let components = ''
        try { components = readFileSync(out, 'utf8') } catch { /* no component CSS */ }
        writeFileSync(out, readFileSync(resolve(import.meta.dirname, 'src/styles.css'), 'utf8') + '\n' + components)
      },
    },
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        haptics: resolve(import.meta.dirname, 'src/haptics.ts'),
        network: resolve(import.meta.dirname, 'src/network.ts'),
        share: resolve(import.meta.dirname, 'src/share.ts'),
        keyboard: resolve(import.meta.dirname, 'src/keyboard.ts'),
        splash: resolve(import.meta.dirname, 'src/splash.ts'),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: ['vue', /^@capacitor\//, /^@m3ui-vue\/m3ui-vue/],
      output: { assetFileNames: 'styles.css' },
    },
    cssCodeSplit: false,
    sourcemap: true,
  },
})
