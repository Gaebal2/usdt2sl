import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/usdt2sl/',
  plugins: [VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'SL ↔ USDT Swap',
      short_name: 'SL Swap',
      description: '비수탁형 SASEUL SL · Ethereum USDT 교환 도구',
      theme_color: '#081513',
      background_color: '#081513',
      display: 'standalone',
      start_url: '/usdt2sl/',
      scope: '/usdt2sl/',
      icons: [
        { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
      ]
    },
    workbox: { navigateFallback: '/index.html' }
  })]
})
