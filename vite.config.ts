import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = env.VITE_BASE_PATH || '/';
  const proxy = {
    '/api': {
      target: env.API_TARGET || 'http://localhost:3000',
      changeOrigin: true,
      // NestJS уже использует префикс /api — не удаляем его.
    },
    '/s3': {
      target: env.MEDIA_TARGET || 'http://127.0.0.1:9000', changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/s3/, ''),
    },
  };
  return {
    base,
    plugins: [react(), VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'media/*.png', 'media/*.svg'],
      manifest: {
        id: base, name: 'Расчёты чувствительности к инсулину', short_name: 'Инсулин',
        description: 'Учебные расчёты чувствительности к инсулину',
        start_url: base, scope: base, display: 'standalone',
        background_color: '#edf1f3', theme_color: '#123b4c', lang: 'ru',
        icons: [
          { src: 'icons/insulin-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/insulin-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/insulin-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,svg,ico,webmanifest}'],
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/s3(?:\/|$)/],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: [{ urlPattern: new RegExp('^https?://[^/]+' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 'media/[^?]+\\.mp4(?:\\?.*)?$'), handler: 'CacheFirst', options: { cacheName: 'insulin-demo-videos-v2', rangeRequests: true, expiration: { maxEntries: 5 } } }], // API, cookies и личные данные не кешируются.
        cleanupOutdatedCaches: true,
      },
    })],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      watch: { usePolling: true },
      proxy,
    },
    preview: { port: 5173, strictPort: true, proxy },
  };
});
