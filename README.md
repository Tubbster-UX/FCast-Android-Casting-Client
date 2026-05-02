# **VIBE CODED APP**

# FCast Mobile

A React Native app for casting video streams to [FCast](https://fcast.org) receivers on your local network. Browse the web, detect video URLs, and cast them directly to any FCast-compatible device.

---

## Features

- **Built-in browser** — detect video streams (HLS, DASH, MP4, WebM, etc.) as you browse
- **Device discovery** — automatically find FCast receivers on your Wi-Fi network
- **Playback controls** — play, pause, seek, and stop from within the app or the notification center
- **Mini cast bar** — control playback without leaving the browser tab
- **System notifications** — casting controls in your phone's notification shade

---

## Prerequisites

Before you start, make sure you have the following installed:

- [Node.js](https://nodejs.org) (v18 or newer — check with `node -v`)
- [Git](https://git-scm.com)
- A phone with **Expo Go** installed, or an Android/iOS emulator

Install Expo Go on your device:
- [Android — Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- [iOS — App Store](https://apps.apple.com/app/expo-go/id982107779)

> **Note:** Some features (notifications, native modules) require a development build rather than Expo Go. See [Running a development build](#running-a-development-build) below.

---

## Getting Started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd FCast
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the dev server

```bash
npm start
```

This opens the Expo CLI in your terminal. You'll see a QR code.

### 4. Open on your device

- **Physical phone:** Open the Expo Go app and scan the QR code. Make sure your phone is on the same Wi-Fi network as your computer.
- **Android emulator:** Press `a` in the terminal (requires Android Studio with a virtual device set up).
- **iOS simulator:** Press `i` in the terminal (macOS + Xcode only).

---

## Running a Development Build

Expo Go doesn't support all native modules (e.g. notifications, custom native code). For the full experience, build and install a development client directly on your device.

### Android

```bash
npm run android
```

This compiles the native Android app and installs it on a connected device or running emulator. You need [Android Studio](https://developer.android.com/studio) with the Android SDK installed.

### iOS

```bash
npm run ios
```

Requires a Mac with [Xcode](https://developer.apple.com/xcode/) installed.

---

## Project Structure

```
app/
  (tabs)/
    browser.tsx     # In-app browser with media detection
    receivers.tsx   # Device discovery + playback controls
    index.tsx       # Home / cast from URL tab
  _layout.tsx       # Root layout & tab navigation
components/         # Shared UI components
constants/          # Theme colors
context/
  fcast-context.tsx # Global FCast state (connection, playback)
modules/
  fcast-sdk/        # Native FCast SDK module
utils/
  media-url-detector.ts  # Video URL detection logic
```

---

## Usage

1. **Find a device** — go to the **Cast** tab and tap the scan button. Make sure your FCast receiver is on the same Wi-Fi network.
2. **Connect** — tap a discovered device to connect.
3. **Browse & cast** — open the **Browser** tab, navigate to a site with video, and tap **Cast** when a stream is detected. Or paste a direct video URL on the **Home** tab.
4. **Control playback** — use the mini bar at the bottom of the browser, the controls on the Cast tab, or the notification in your phone's notification shade.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| No devices found | Ensure your phone and receiver are on the same Wi-Fi network. Some routers block mDNS — try enabling "AP Isolation" off. |
| Notifications not showing | On Android, go to Settings → Apps → FCast → Notifications and enable the **Casting** channel. |
| `npm install` fails | Make sure you're on Node 18+. Try deleting `node_modules` and running `npm install` again. |
| Metro bundler won't start | Run `npx expo start --clear` to clear the cache. |
| Build fails on Android | Make sure `ANDROID_HOME` is set and the Android SDK build tools are installed via Android Studio. |

---

## Learn More

- [Expo documentation](https://docs.expo.dev)
- [Expo Router (file-based routing)](https://docs.expo.dev/router/introduction)
- [FCast protocol](https://fcast.org)
- [React Native docs](https://reactnative.dev/docs/getting-started)
