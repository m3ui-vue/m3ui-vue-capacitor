# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-12-11

### Changed

- Works with `@m3ui-vue/m3ui-vue` 2 (peer `^1.16.0 || ^2.0.0`); tested with 2.0.2

## [0.2.0] - 2026-12-06

### Added

- `@m3ui-vue/capacitor/splash`: `hideNativeSplash()`, for m3ui-vue's `MSplash` `@shown` (with `launchAutoHide: false`)
- `usePermission()`: a runtime permission asked with m3ui-vue's `MPermissionPrompt` first, the system's prompt on
  Continue, and the settings once it's denied for good (`openSettings`)
- `@m3ui-vue/capacitor/keyboard`: `useKeyboard()` (`visible`, `height`, `m3-keyboard-open` on `<html>`) and
  `hideKeyboard()`

## [0.1.0] - 2026-12-06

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
