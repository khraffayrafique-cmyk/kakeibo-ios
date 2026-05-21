import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.khraffay.kakeibo',
  appName: 'Kakeibo',
  webDir: 'dist',
  server: {
    // Allow Firebase / Google auth domains inside the WKWebView
    allowNavigation: [
      '*.googleapis.com',
      '*.firebaseio.com',
      '*.firebaseapp.com',
      '*.google.com',
      'accounts.google.com',
    ],
  },
  ios: {
    // Respect safe-area insets (notch / Dynamic Island)
    contentInset: 'always',
    backgroundColor: '#ffffff',
    // Prevent the entire page from scrolling — the app handles its own scroll
    scrollEnabled: false,
    // Use the iOS system font fallback stack
    preferredContentMode: 'mobile',
    // Allow inline media autoplay (charts, animations)
    allowsInlineMediaPlayback: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#c4553d',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    Keyboard: {
      // Resize the body so the keyboard doesn't overlap inputs
      resize: 'body',
      resizeOnFullScreen: true,
    },
    StatusBar: {
      style: 'default',
      backgroundColor: '#ffffff',
    },
  },
};

export default config;
