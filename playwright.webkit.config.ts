import { defineConfig } from '@playwright/test'
import base from './playwright.config'

// 单独运行触屏专项，日常 Chromium 检查不需要安装 WebKit。
export default defineConfig({
  ...base,
  testMatch: ['**/explorer.spec.ts', '**/acceptance.spec.ts'],
  workers: 1,
  timeout: 60_000,
  projects: [[390, 844], [844, 390], [768, 1024]].map(([width, height]) => ({
    name: 'webkit-' + width,
    use: {
      browserName: 'webkit' as const,
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    },
  })),
})
