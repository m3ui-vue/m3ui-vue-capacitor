# @m3ui-vue/capacitor

<p>
  <a href="https://www.npmjs.com/package/@m3ui-vue/capacitor"><img src="https://img.shields.io/npm/v/@m3ui-vue/capacitor?color=blue" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@m3ui-vue/capacitor"><img src="https://img.shields.io/npm/l/@m3ui-vue/capacitor" alt="license"></a>
</p>

Capacitor integration for [m3ui-vue](https://m3ui.dev), the Material Design 3 component library for Vue 3 + Tailwind
CSS v4: Android's back button closes what's open before leaving the page, the system bars' icons follow the light/dark
theme, and the components' haptic feedback plays through the device's own haptics.

**Full guide: [m3ui.dev/integrations/capacitor](https://m3ui.dev/integrations/capacitor).**

> **0.x.** The API may still change between minor versions.

## Install

```bash
pnpm add @m3ui-vue/capacitor @m3ui-vue/m3ui-vue @capacitor/core @capacitor/app
pnpm add @capacitor/haptics # optional, for /haptics
```

Capacitor 9 or later, m3ui-vue 1.16.0 or later.

## Setup

```ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { createM3Capacitor } from '@m3ui-vue/capacitor'
import { installNativeHaptics } from '@m3ui-vue/capacitor/haptics'
import App from './App.vue'

installNativeHaptics()
createApp(App).use(createM3UI()).use(createM3Capacitor()).mount('#app')
```

```css
@import '@m3ui-vue/capacitor/styles';
```

And let the page run under the system bars (the components keep clear of them, see
[safe areas](https://m3ui.dev/setup#safe-areas)):

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

In a browser it all does nothing, so the same build runs on the web.

| Option | Default | |
|---|---|---|
| `backButton` | `true` | Android's back button: closes the open surface on top (a menu, then the dialog under it, a sheet, the drawer…), else goes back in history, else `onRootBack` |
| `onRootBack` | `'minimize'` | With nothing open and no history: `'minimize'` sends the app to the background (Android's own apps since 12), `'exit'` closes it, or a function of yours |
| `systemBars` | `true` | Status and navigation bar icons light on `.dark`, dark otherwise, following `useTheme()` live |

Also exported: `setupM3Capacitor(options)` (the same without a Vue app; returns a function that undoes it),
`goBack(canGoBack, onRootBack?)` (the back button's walk, for a handler of your own) and `isNative()`.

`<html>` gets `m3-native` and `m3-android` / `m3-ios`, for your own CSS. `/styles` uses them to drop the tap
highlight, the overscroll glow and the long-press callout on links and images.

## Haptics

`installNativeHaptics()` plays every component's haptic feedback (a long press that picks something up, a key tap, a
refused drop) through `@capacitor/haptics`; iOS has no `navigator.vibrate`, so without it there are none there.
`capacitorHaptics` is the handler itself, to wrap in your own.

## License

MIT
