
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/paryaplanner/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: "Pariya's Little Universe",
        short_name: 'Pariya',
        description: 'پلنر شخصی پریا',
        theme_color: '#fff4f8',
        background_color: '#fff8fb',
        display: 'standalone',
        dir: 'rtl',
        lang: 'fa',
        start_url: '/paryaplanner/',
        icons: [
          {
            src: '/paryaplanner/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        navigateFallback: '/paryaplanner/index.html'
      }
    })
  ]
})
