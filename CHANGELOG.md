# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - Unreleased

Needs `@m3ui-vue/m3ui-vue` 1.16.0.

### Added

- `createM3Capacitor()` / `setupM3Capacitor()`: Android's back button through the open surfaces, then history, then
  the app to the background (`onRootBack`); system bar icons that follow the theme; `m3-native` / `m3-<platform>` on
  `<html>`
- `@m3ui-vue/capacitor/haptics`: `installNativeHaptics()` and `capacitorHaptics`
- `@m3ui-vue/capacitor/network`: `useNetwork()` and `MOfflineBanner`
- `@m3ui-vue/capacitor/share`: `useShare()` and `MShareButton` (copies the link where nothing can share)
- `@m3ui-vue/capacitor/styles`: no tap highlight, overscroll glow or link callout in the app; the components' CSS
- A warning in development when the page has no `viewport-fit=cover`
