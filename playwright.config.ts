import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4397'

export default defineConfig({
  testDir: './tests',
  workers: 3,
  use: { baseURL, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [360, 390, 768, 1440].map(width => ({
    name: 'chromium-' + width,
    use: {
      viewport: { width, height: width === 360 ? 780 : width === 390 ? 844 : 900 },
      hasTouch: width < 1024,
      isMobile: width < 1024,
    },
  })),
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4397',
    url: baseURL,
  },
})
