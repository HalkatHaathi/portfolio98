import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { getYtmClientVersion, getYtmProxyHeaders } from './lib/ytmusicProxyHeaders.js'

const ytmProxy = {
  target: 'https://music.youtube.com',
  changeOrigin: true,
  secure: true,
  rewrite: (path) => path.replace(/^\/api\/ytmusic/, '/youtubei/v1'),
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq) => {
      const headers = getYtmProxyHeaders(getYtmClientVersion())
      for (const [name, value] of Object.entries(headers)) {
        proxyReq.setHeader(name, value)
      }
    })
  },
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    }
  },
  server: {
    proxy: {
      '/api/ytmusic': ytmProxy,
    },
  },
  preview: {
    proxy: {
      '/api/ytmusic': ytmProxy,
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
})
