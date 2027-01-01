import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: [],
      manifest: {
        name: 'Sara AI Companion',
        short_name: 'Sara',
        description: 'Offline-ready Chibi AI companion',
        theme_color: '#171727',
        background_color: '#171727',
        display: 'standalone',
        start_url: './',
        icons: []
      },
      workbox: {
        navigateFallback: 'index.html'
      }
    })
  ]
});
