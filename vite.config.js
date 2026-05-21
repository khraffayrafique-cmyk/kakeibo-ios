import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Capacitor loads the built files from the 'dist' folder directly on-device.
// No PWA service-worker needed (the native shell handles offline).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Raise the chunk-size warning limit — bundle size matters less on-device
    chunkSizeWarningLimit: 3000,
  },
  server: {
    port: 3000,
    open: true,
  },
});
