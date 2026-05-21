# 📒 Kakeibo — iOS App

> A mindful Japanese money-tracking app, wrapped as a native iOS app using [Capacitor](https://capacitorjs.com/).

The app is built on **React + Vite + MUI v5 + Firebase** (the same codebase as the web version). Capacitor wraps the compiled web bundle in a native **WKWebView** shell, giving you a real `.ipa` you can run on a device or submit to the App Store — with no UI rewrites needed.

---

## Prerequisites

Install all of these before you begin.

| Tool | Version | How to get it |
|------|---------|---------------|
| **macOS** | 13 Ventura or later | Required for Xcode 15+ |
| **Xcode** | 15 or later | [Mac App Store](https://apps.apple.com/app/xcode/id497799835) |
| **Xcode Command Line Tools** | matches Xcode | `xcode-select --install` |
| **Node.js** | 18 or later | [nodejs.org](https://nodejs.org) |
| **CocoaPods** | 1.13 or later | `sudo gem install cocoapods` |
| **npm** | bundled with Node | — |

After installing Xcode, point the system at it:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

---

## One-time Setup

Clone the repo and install JS dependencies:

```bash
git clone https://github.com/khraffayrafique-cmyk/kakeibo-ios.git
cd kakeibo-ios
npm install
```

Install the iOS native dependencies (CocoaPods):

```bash
cd ios/App
pod install
cd ../..
```

> `pod install` downloads Capacitor's native Swift/ObjC libraries. It needs an internet connection and takes ~1–2 minutes the first time.

---

## Running the App

### On iOS Simulator (no Apple account needed)

```bash
# 1. Build the web app and sync changes to the iOS project
npm run cap:sync

# 2. Open Xcode
npm run cap:open
```

In Xcode:
1. Select a simulator (e.g. **iPhone 16 Pro**) from the device picker in the toolbar
2. Press **▶ Run** (`Cmd + R`)

The app launches in the iOS Simulator in ~30 seconds.

### On a Real Device

1. Connect your iPhone via USB
2. In Xcode → **Signing & Capabilities** tab → select your **Team** (Apple ID)
3. Change the **Bundle Identifier** from `com.khraffay.kakeibo` to something unique (e.g. `com.yourname.kakeibo`) if you're using a free Apple account
4. Select your device from the toolbar
5. Press **▶ Run** (`Cmd + R`)
6. On your iPhone: **Settings → General → VPN & Device Management** → trust the developer certificate

### Daily development flow

After changing any source file:

```bash
npm run cap:sync   # rebuilds web + copies to iOS
# Then press Cmd+R in Xcode (no need to re-open)
```

---

## Firebase / Google Sign-In Setup

The app uses Firebase Authentication and Firestore. The iOS version uses `signInWithRedirect` (instead of `signInWithPopup`) because WKWebView does not allow pop-up windows — this is already configured in `src/hooks/useFirebase.js`.

For Google Sign-In to complete the OAuth redirect correctly on iOS you need to add your **Reversed Client ID** as a URL scheme in Xcode:

1. Open `ios/App/App.xcworkspace` in Xcode
2. Select the **App** target → **Info** tab → **URL Types** section
3. Click **+** and add:
   - **Identifier**: `com.googleusercontent.apps`
   - **URL Schemes**: your Reversed Client ID from `GoogleService-Info.plist`
     (it looks like `com.googleusercontent.apps.123456789-abc...`)

You can find the Reversed Client ID in your [Firebase Console](https://console.firebase.google.com):
> Project Settings → General → Your apps → iOS app → GoogleService-Info.plist

> **Note**: Guest Mode works fully without any Firebase setup. Login is only required to sync data across devices.

---

## Creating a Build (App Store / TestFlight)

### Step 1 — Enrol in the Apple Developer Program

You need a paid **Apple Developer account** ($99/year) to distribute on the App Store or TestFlight.  
[developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/)

### Step 2 — Register the App ID

1. [developer.apple.com](https://developer.apple.com) → **Certificates, Identifiers & Profiles**
2. **Identifiers** → **+** → **App IDs**
3. Bundle ID: `com.khraffay.kakeibo`

### Step 3 — Create a Distribution Certificate

In Xcode → **Settings** → **Accounts** → add your Apple ID → **Manage Certificates** → **+** → **Apple Distribution**.

### Step 4 — Archive the app

```bash
npm run cap:sync        # make sure the latest web build is synced
npm run cap:open        # open Xcode
```

In Xcode:
1. Set the scheme device to **Any iOS Device (arm64)** (not a simulator)
2. **Product** → **Archive**
3. Wait for the archive to complete (2–5 min)

### Step 5 — Distribute

In the **Organizer** window that opens after archiving:
1. Select the archive → **Distribute App**
2. Choose:
   - **TestFlight & App Store** — for App Store submission / TestFlight beta
   - **Ad Hoc** — install directly on specific registered devices
3. Follow the wizard (Xcode handles signing automatically with **Automatically manage signing**)
4. Upload to App Store Connect

---

## Project Structure

```
kakeibo-ios/
├── src/                        ← React source (identical to web version)
│   ├── components/             ← All UI components
│   ├── hooks/                  ← Firebase hooks (auth uses signInWithRedirect)
│   ├── config/                 ← Firebase config, theme
│   └── data/                   ← Categories, training plan data
├── public/                     ← Static assets (icons, favicon)
├── ios/                        ← Xcode project (generated by Capacitor)
│   └── App/
│       ├── App.xcworkspace     ← ← Open THIS in Xcode (not .xcodeproj)
│       ├── Podfile             ← CocoaPods dependencies
│       └── App/
│           ├── AppDelegate.swift
│           ├── Info.plist
│           └── Assets.xcassets ← App icon goes here
├── dist/                       ← Built web bundle (git-ignored)
├── capacitor.config.ts         ← Capacitor configuration
├── vite.config.js              ← Vite build config (no PWA plugin)
└── package.json
```

---

## Key npm Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start Vite dev server (browser only) |
| `npm run build` | Build the web bundle into `dist/` |
| `npm run cap:sync` | Build + copy `dist/` to the Xcode project |
| `npm run cap:open` | Open the Xcode workspace |
| `npm run cap:run` | Build + sync + open Xcode (full flow) |

---

## Changing the App Icon

1. Create a **1024×1024 px PNG** (no alpha, no rounded corners — Apple adds the rounding)
2. In Xcode: select **App** target → **Assets.xcassets** → **AppIcon**
3. Drag your image onto the **1024pt App Store** slot
4. For all other sizes, use [appicon.co](https://www.appicon.co) to generate the full set

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `xcode-select: error: tool 'xcodebuild' requires Xcode` | Run `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer` |
| `pod install` fails | Make sure CocoaPods is installed: `sudo gem install cocoapods` |
| App runs but Google Sign-In doesn't return | Add the Reversed Client ID URL scheme (see Firebase section above) |
| White screen on launch | Run `npm run cap:sync` — the `dist/` folder may be missing or stale |
| Signing error in Xcode | Xcode → Signing & Capabilities → select your Team |
| `pod: command not found` after gem install | Add to PATH: `export PATH="/usr/local/lib/ruby/gems/3.x/bin:$PATH"` |

---

## Tech Stack

- **React 18** + **Vite 5** — UI framework and build tool
- **MUI v5** — Material Design components
- **Firebase v10** — Firestore database + Google Authentication
- **Recharts** — Charts (weekly/yearly/category breakdown)
- **Capacitor 6** — Native iOS wrapper (WKWebView shell)
- **CocoaPods** — iOS dependency manager for Capacitor plugins
