import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Offline support (constitution VII, V15): the service worker precaches the whole app shell,
    // including the lazily loaded practice and game tables, the font and the icons.
    VitePWA({
      strategies: 'generateSW',
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['fonts/*.woff2', 'icons/*.svg'],
      manifest: {
        name: 'Mahjong Academy',
        short_name: 'Mahjong',
        description:
          'Learn Chinese Classical Mahjong from scratch by playing with interactive tiles.',
        theme_color: '#23634d',
        background_color: '#fbf8f1',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The real budget is gzip size, checked by scripts/check-bundle-size.mjs after every build.
  build: { chunkSizeWarningLimit: 600 },
  server: { port: 5173 },
  preview: { port: 4173 },
});
