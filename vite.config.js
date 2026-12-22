import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { DEV_API_TARGET } = loadEnv(mode, process.cwd(), 'DEV_API_')

  return {
    plugins: [react()],
    server: {
      // 백엔드가 CORS를 허용하지 않아, 개발 서버가 /api 요청을 대신 전달합니다.
      proxy: DEV_API_TARGET
        ? { '/api': { target: DEV_API_TARGET, changeOrigin: true } }
        : undefined,
    },
  }
})
