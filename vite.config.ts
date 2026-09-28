import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

/**
 * DigitalScope Tools 构建配置。
 * 隐私铁律（TOOLS-PRIVACY）：构建期校验——任何 fetch/XHR/WebSocket 使用都会被
 * eslint no-restricted-globals 拦截 + 测试断言（见 eslint.config 与 privacy.test.ts）。
 */
export default defineConfig({
  plugins: [vue()],
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
  },
})
