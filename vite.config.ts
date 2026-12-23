import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// BASE_PATH is set by the GitHub Pages workflow to "/<repo-name>/".
// Locally (and on hosts that serve from the domain root) it is "/".
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  build: {
    rolldownOptions: {
      output: {
        // Keep Firebase in its own on-demand chunk (ignored in globIgnores below), and split
        // textbook lessons per class so no precached bundle crosses Workbox's 2 MiB limit.
        manualChunks: (id) => {
          if (/node_modules\/(firebase|@firebase)\//.test(id)) return 'firebase'
          const m = /src\/content\/curriculum\/lessons\/(c\d)-/.exec(id)
          if (m) return `lessons-${m[1]}`
          return undefined
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'খেলাঘর',
        short_name: 'Khelaghor',
        description: 'Learn Bangla, English and Math with joy, for kids aged 1 to 10.',
        lang: 'bn',
        theme_color: '#ff8a3d',
        background_color: '#fff8ec',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        // Textbook pages (public/books, about 44 MB) are not downloaded up front: each page is
        // cached the first time it is opened, so lessons a child has seen work offline.
        // The Firebase code is only for grown-ups who sign in: fetched (and cached) when needed.
        // The live quiz (/play) and its Excel and QR code libraries likewise load when opened.
        globIgnores: ['books/**', 'stories/**', 'emoji/**', 'covers/**', 'assets/firebase-*.js', 'assets/PlayRoutes-*.js', 'assets/AdminRoutes-*', 'assets/exceljs*.js', 'assets/browser-*.js'],
        // Recorded voice clips are cached the first time they play.
        runtimeCaching: [
          {
            // Sticker and picture artwork (about 200 small SVG files) and Class 3 to 5 covers: cached when first shown.
            urlPattern: ({ url }) => url.pathname.includes('/emoji/') || url.pathname.includes('/covers/'),
            handler: 'CacheFirst',
            options: { cacheName: 'artwork', expiration: { maxEntries: 400 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/books/'),
            handler: 'CacheFirst',
            options: { cacheName: 'book-pages', expiration: { maxEntries: 700 } },
          },
          {
            // Story book pages and covers: a book opened once can be read again offline.
            urlPattern: ({ url }) => url.pathname.includes('/stories/'),
            handler: 'CacheFirst',
            options: { cacheName: 'story-pages', expiration: { maxEntries: 1500 } },
          },
          {
            urlPattern: ({ url }) => /\/assets\/firebase-[^/]+\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'firebase-code', expiration: { maxEntries: 4 } },
          },
          {
            urlPattern: ({ url }) => /\/assets\/(PlayRoutes|exceljs|browser)[^/]*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'live-quiz-code', expiration: { maxEntries: 8 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: { cacheName: 'voice-clips', expiration: { maxEntries: 2000 } },
          },
        ],
      },
    }),
  ],
})
