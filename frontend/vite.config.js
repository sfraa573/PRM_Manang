
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const apiTarget = loadEnv(mode, process.cwd(), '').VITE_API_URL?.replace(/\/+$/, '')

  return {
    plugins: [react()],
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    server: apiTarget
      ? {
          proxy: {
            '/api': {
              target: apiTarget,
              changeOrigin: true,
              configure(proxy) {
                proxy.on('proxyReq', (proxyRequest, request) => {
                  if (request.headers.origin) {
                    proxyRequest.setHeader('origin', apiTarget)
                  }
                })
              },
            },
          },
        }
      : undefined,
  }
})
