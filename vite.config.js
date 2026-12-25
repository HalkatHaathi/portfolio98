import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { getYtmClientVersion, getYtmProxyHeaders } from './lib/ytmusicProxyHeaders.js'
import nowPlaying from './lib/nowPlaying.js'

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

// runs api/nowplaying locally the way Vercel would
const nowPlayingDev = {
  name: 'now-playing',
  configureServer(server) {
    server.middlewares.use('/api/nowplaying', (req, res) => {
      res.status = (code) => ((res.statusCode = code), res)
      res.json = (body) => res.end(JSON.stringify(body))
      let raw = ''
      req.on('data', (chunk) => (raw += chunk).length > 2000 && req.destroy())
      req.on('end', () => {
        try {
          req.body = JSON.parse(raw || 'null')
        } catch {
          req.body = null
        }
        nowPlaying(req, res)
      })
    })
  },
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  process.env.HOLO_KEY ??= loadEnv(mode, process.cwd(), 'HOLO_').HOLO_KEY
  return {
  plugins: [react(), nowPlayingDev],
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
  }
})
